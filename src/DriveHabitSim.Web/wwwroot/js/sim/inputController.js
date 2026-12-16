import { VEHICLE_SPECS, MIRROR_FOCUS, SIGNAL_STATES } from "./constants.js";

export class InputController {
    constructor(canvas, callbacks) {
        this.canvas = canvas;
        this.callbacks = callbacks;
        this.keys = new Set();

        this.mouseSteeringEnabled = false;
        this.mouseSteerNormalized = 0;

        this.isDraggingLook = false;
        this.lastPointerX = 0;
        this.lastPointerY = 0;
        this.lookYawOffset = 0;
        this.lookPitchOffset = 0;

        this.activeMirrorGlance = MIRROR_FOCUS.NONE;
        this.mirrorTapExpireMs = 0;
        this.reverseHoldTimer = 0;

        this.secondsSinceLastMirrorCheck = 0;
        this.secondsSinceLeftMirrorCheck = 0;
        this.secondsSinceRightMirrorCheck = 0;

        this.onKeyDown = this.handleKeyDown.bind(this);
        this.onKeyUp = this.handleKeyUp.bind(this);
        this.onPointerDown = this.handlePointerDown.bind(this);
        this.onPointerMove = this.handlePointerMove.bind(this);
        this.onPointerUp = this.handlePointerUp.bind(this);

        window.addEventListener("keydown", this.onKeyDown);
        window.addEventListener("keyup", this.onKeyUp);
        canvas.addEventListener("pointerdown", this.onPointerDown);
        window.addEventListener("pointermove", this.onPointerMove);
        window.addEventListener("pointerup", this.onPointerUp);
    }

    setMouseSteering(enabled) {
        this.mouseSteeringEnabled = enabled;
        if (!enabled) this.mouseSteerNormalized = 0;
    }

    triggerMirrorGlance(focus, durationMs = 1500) {
        this.activeMirrorGlance = focus;
        this.mirrorTapExpireMs = performance.now() + durationMs;
        this.recordMirrorCheck(focus);
    }

    recordMirrorCheck(focus) {
        if (focus === MIRROR_FOCUS.NONE) return;
        this.secondsSinceLastMirrorCheck = 0;
        if (focus === MIRROR_FOCUS.LEFT) this.secondsSinceLeftMirrorCheck = 0;
        if (focus === MIRROR_FOCUS.RIGHT) this.secondsSinceRightMirrorCheck = 0;
    }

    handleKeyDown(e) {
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
        this.callbacks.onUserGesture?.();

        const code = e.code;
        if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) {
            e.preventDefault();
        }

        const isRepeat = this.keys.has(code);
        this.keys.add(code);
        if (isRepeat) return;

        switch (code) {
            case "KeyQ":
                this.callbacks.onSignal?.(SIGNAL_STATES.LEFT);
                break;
            case "KeyE":
                this.callbacks.onSignal?.(SIGNAL_STATES.RIGHT);
                break;
            case "KeyH":
                this.callbacks.onSignal?.(SIGNAL_STATES.HAZARD);
                break;
            case "Digit1":
                this.activeMirrorGlance = MIRROR_FOCUS.LEFT;
                this.mirrorTapExpireMs = 0;
                this.recordMirrorCheck(MIRROR_FOCUS.LEFT);
                break;
            case "Digit2":
                this.activeMirrorGlance = MIRROR_FOCUS.CENTER;
                this.mirrorTapExpireMs = 0;
                this.recordMirrorCheck(MIRROR_FOCUS.CENTER);
                break;
            case "Digit3":
                this.activeMirrorGlance = MIRROR_FOCUS.RIGHT;
                this.mirrorTapExpireMs = 0;
                this.recordMirrorCheck(MIRROR_FOCUS.RIGHT);
                break;
            case "ShiftLeft":
            case "ShiftRight":
                this.callbacks.onShift?.(1);
                break;
            case "ControlLeft":
            case "ControlRight":
                this.callbacks.onShift?.(-1);
                break;
            case "KeyX":
                this.callbacks.onToggleReverse?.();
                break;
            case "Space":
                this.callbacks.onToggleHandbrake?.();
                break;
            case "KeyL":
                this.callbacks.onToggleLights?.();
                break;
            case "KeyK":
                this.callbacks.onHorn?.();
                break;
            case "KeyM":
                this.mouseSteeringEnabled = !this.mouseSteeringEnabled;
                this.callbacks.onMouseSteeringChanged?.(this.mouseSteeringEnabled);
                break;
            case "KeyR":
                this.lookYawOffset = 0;
                this.lookPitchOffset = 0;
                this.activeMirrorGlance = MIRROR_FOCUS.NONE;
                break;
            case "KeyN":
            case "Tab":
                e.preventDefault();
                this.callbacks.onToggleMap?.();
                break;
        }
    }

    handleKeyUp(e) {
        this.keys.delete(e.code);
        if (
            (e.code === "Digit1" && this.activeMirrorGlance === MIRROR_FOCUS.LEFT) ||
            (e.code === "Digit2" && this.activeMirrorGlance === MIRROR_FOCUS.CENTER) ||
            (e.code === "Digit3" && this.activeMirrorGlance === MIRROR_FOCUS.RIGHT)
        ) {
            this.activeMirrorGlance = MIRROR_FOCUS.NONE;
        }
    }

    handlePointerDown(e) {
        this.callbacks.onUserGesture?.();
        this.isDraggingLook = true;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
    }

    handlePointerMove(e) {
        if (this.mouseSteeringEnabled) {
            const rect = this.canvas.getBoundingClientRect();
            const rel = (e.clientX - rect.left) / Math.max(1, rect.width);
            this.mouseSteerNormalized = Math.max(-1, Math.min(1, (rel - 0.5) * 2.2));
        }

        if (!this.isDraggingLook) return;
        const dx = e.clientX - this.lastPointerX;
        const dy = e.clientY - this.lastPointerY;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;

        this.lookYawOffset = Math.max(-1.25, Math.min(1.25, this.lookYawOffset - dx * 0.0045));
        this.lookPitchOffset = Math.max(-0.45, Math.min(0.45, this.lookPitchOffset - dy * 0.0035));
    }

    handlePointerUp() {
        this.isDraggingLook = false;
    }

    sample(dt, nowMs) {
        this.secondsSinceLastMirrorCheck += dt;
        this.secondsSinceLeftMirrorCheck += dt;
        this.secondsSinceRightMirrorCheck += dt;

        if (this.mirrorTapExpireMs > 0 && nowMs > this.mirrorTapExpireMs) {
            this.activeMirrorGlance = MIRROR_FOCUS.NONE;
            this.mirrorTapExpireMs = 0;
        }

        const up = this.keys.has("KeyW") || this.keys.has("ArrowUp");
        const down = this.keys.has("KeyS") || this.keys.has("ArrowDown");
        const left = this.keys.has("KeyA") || this.keys.has("ArrowLeft");
        const right = this.keys.has("KeyD") || this.keys.has("ArrowRight");

        let throttle = up ? 1 : 0;
        let brake = down ? 1 : 0;
        let steerAxis = (right ? 1 : 0) - (left ? 1 : 0);
        let directWheelDeg = this.mouseSteeringEnabled
            ? this.mouseSteerNormalized * VEHICLE_SPECS.maxSteeringWheelDeg
            : null;

        if (down && !up) {
            this.reverseHoldTimer += dt;
        } else {
            this.reverseHoldTimer = 0;
        }

        // Physical Steering Wheel / Gamepad Support
        const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
        const gp = gamepads && gamepads[0];
        if (gp && gp.connected) {
            const axis0 = Math.abs(gp.axes[0] || 0) > 0.03 ? gp.axes[0] : 0;
            if (axis0 !== 0) {
                directWheelDeg = axis0 * VEHICLE_SPECS.maxSteeringWheelDeg;
            }
            if (gp.buttons[7] && gp.buttons[7].value > 0.05) throttle = Math.max(throttle, gp.buttons[7].value);
            if (gp.buttons[6] && gp.buttons[6].value > 0.05) brake = Math.max(brake, gp.buttons[6].value);
        }

        // Slowly spring manual drag look back to forward if user isn't dragging
        if (!this.isDraggingLook && (Math.abs(this.lookYawOffset) > 0.001 || Math.abs(this.lookPitchOffset) > 0.001)) {
            this.lookYawOffset *= Math.max(0, 1 - dt * 2.5);
            this.lookPitchOffset *= Math.max(0, 1 - dt * 2.5);
        }

        return {
            throttle,
            brake,
            steerAxis,
            directWheelDeg,
            reverseHoldTimer: this.reverseHoldTimer,
            refuelHeld: this.keys.has("KeyF")
        };
    }

    getTargetCameraLook() {
        switch (this.activeMirrorGlance) {
            case MIRROR_FOCUS.LEFT:
                return { yaw: 0.56, pitch: -0.08, xOff: -0.05 };
            case MIRROR_FOCUS.CENTER:
                return { yaw: -0.34, pitch: 0.14, xOff: 0.03 };
            case MIRROR_FOCUS.RIGHT:
                return { yaw: -0.78, pitch: -0.08, xOff: 0.09 };
            default:
                return { yaw: this.lookYawOffset, pitch: this.lookPitchOffset, xOff: 0 };
        }
    }

    dispose() {
        window.removeEventListener("keydown", this.onKeyDown);
        window.removeEventListener("keyup", this.onKeyUp);
        this.canvas.removeEventListener("pointerdown", this.onPointerDown);
        window.removeEventListener("pointermove", this.onPointerMove);
        window.removeEventListener("pointerup", this.onPointerUp);
    }
}
