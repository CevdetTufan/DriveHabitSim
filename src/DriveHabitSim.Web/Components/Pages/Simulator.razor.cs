using System.Globalization;
using DriveHabitSim.Application.Constants;
using DriveHabitSim.Application.DTOs;
using DriveHabitSim.Application.UseCases;
using DriveHabitSim.Domain.Common;
using DriveHabitSim.Domain.Enums;
using DriveHabitSim.Domain.Models;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace DriveHabitSim.Web.Components.Pages;

public partial class Simulator
{
    private const string CanvasElementId = "drive-sim-canvas";
    private const string EngineModulePath = "./js/sim/simEngine.js";

    private readonly SemaphoreSlim _actionLock = new(1, 1);
    private readonly CancellationTokenSource _cts = new();

    private IJSObjectReference? _simModule;
    private DotNetObjectReference<Simulator>? _dotNetRef;
    private bool _engineInitialized;

    protected DriveMode ActiveMode { get; private set; } = DriveMode.FreeDriveCity;
    protected TransmissionMode ActiveTransmission { get; private set; } = TransmissionMode.Automatic;
    protected TelemetrySnapshot LatestTelemetry { get; private set; } = new();
    protected LiveCoachStateDto CoachState { get; private set; } = new(90, "A", null, [], [], 0, 0);

    protected bool IsMuted { get; private set; }
    protected bool IsBusy { get; private set; }
    protected bool ShowCalibration { get; private set; }
    protected bool ShowControls { get; private set; }
    protected bool ShowMapModal { get; private set; }
    protected bool ShowReportModal { get; private set; }
    protected bool MouseSteeringEnabled { get; private set; }

    protected string? WebGlErrorMessage { get; private set; }
    protected DrivingSessionSummary? CurrentReport { get; private set; }
    protected IReadOnlyList<DrivingSessionSummary> SessionHistory { get; private set; } = [];
    protected bool IsLoadingHistory { get; private set; }
    protected string? HistoryErrorMessage { get; private set; }

    protected double LeftYawDeg { get; private set; }
    protected double LeftPitchDeg { get; private set; }
    protected double CenterYawDeg { get; private set; }
    protected double RightYawDeg { get; private set; }
    protected double SeatHeightCm { get; private set; }

    protected string LanguageButtonText =>
        string.Equals(L.CurrentCulture, SimulationDefaults.EnglishLanguage, StringComparison.OrdinalIgnoreCase)
            ? "TR"
            : "EN";

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (!firstRender || _engineInitialized)
        {
            return;
        }

        _engineInitialized = true;
        _dotNetRef = DotNetObjectReference.Create(this);

        try
        {
            _simModule = await JsRuntime.InvokeAsync<IJSObjectReference>("import", _cts.Token, EngineModulePath);
            var result = await _simModule.InvokeAsync<JsInitResult>(
                "initSimulator",
                _cts.Token,
                CanvasElementId,
                _dotNetRef,
                new
                {
                    driveMode = (int)ActiveMode,
                    transmissionMode = (int)ActiveTransmission,
                    telemetryIntervalMs = SimulationDefaults.TelemetryIntervalMs,
                    labels = L.GetClientLabels()
                });

            if (!result.Ok)
            {
                WebGlErrorMessage = string.IsNullOrWhiteSpace(result.Error)
                    ? L.Get(LocalizationKeys.StateWebGlError)
                    : $"{L.Get(LocalizationKeys.StateWebGlError)} ({result.Error})";
                await InvokeAsync(StateHasChanged);
            }
        }
        catch (OperationCanceledException)
        {
            // Component disposed
        }
        catch (JSException ex)
        {
            WebGlErrorMessage = $"{L.Get(LocalizationKeys.StateWebGlError)} ({ex.Message})";
            await InvokeAsync(StateHasChanged);
        }
    }

    [JSInvokable]
    public async Task OnTelemetryReceived(TelemetrySnapshot snapshot)
    {
        if (_cts.IsCancellationRequested)
        {
            return;
        }

        LatestTelemetry = snapshot;
        CoachState = await CoachSession.IngestTelemetryAsync(snapshot, _cts.Token);
        await InvokeAsync(StateHasChanged);
    }

    [JSInvokable]
    public async Task OnMouseSteeringChanged(bool enabled)
    {
        MouseSteeringEnabled = enabled;
        await InvokeAsync(StateHasChanged);
    }

    [JSInvokable]
    public async Task OnToggleMapRequested()
    {
        ShowMapModal = !ShowMapModal;
        if (ShowMapModal)
        {
            ShowCalibration = false;
            ShowControls = false;
        }
        await InvokeAsync(StateHasChanged);
    }

    protected async Task SelectDriveModeAsync(DriveMode mode)
    {
        if (!await _actionLock.WaitAsync(0, _cts.Token)) return;
        try
        {
            ActiveMode = mode;
            await CoachSession.ResetSessionAsync(new SessionStartRequest(ActiveMode, ActiveTransmission), _cts.Token);
            CoachState = await CoachSession.GetSnapshotAsync(_cts.Token);
            if (_simModule is not null)
            {
                await _simModule.InvokeVoidAsync("setMode", _cts.Token, (int)mode);
            }
        }
        finally
        {
            _actionLock.Release();
        }
    }

    protected async Task SelectTransmissionAsync(TransmissionMode txMode)
    {
        if (!await _actionLock.WaitAsync(0, _cts.Token)) return;
        try
        {
            ActiveTransmission = txMode;
            if (_simModule is not null)
            {
                await _simModule.InvokeVoidAsync("setTransmissionMode", _cts.Token, (int)txMode);
            }
        }
        finally
        {
            _actionLock.Release();
        }
    }

    protected async Task GlanceMirrorAsync(MirrorFocus focus)
    {
        if (_simModule is null) return;
        await _simModule.InvokeVoidAsync("glanceMirror", _cts.Token, (int)focus);
    }

    protected async Task ToggleMuteAsync()
    {
        IsMuted = !IsMuted;
        if (_simModule is not null)
        {
            await _simModule.InvokeVoidAsync("setMuted", _cts.Token, IsMuted);
        }
    }

    protected async Task ResetPositionAsync()
    {
        if (_simModule is not null)
        {
            await _simModule.InvokeVoidAsync("resetCar", _cts.Token);
        }
    }

    protected void ToggleLanguage()
    {
        string next = string.Equals(L.CurrentCulture, SimulationDefaults.EnglishLanguage, StringComparison.OrdinalIgnoreCase)
            ? SimulationDefaults.DefaultLanguage
            : SimulationDefaults.EnglishLanguage;
        L.SetCulture(next);
    }

    protected void ToggleCalibrationPanel()
    {
        ShowCalibration = !ShowCalibration;
        if (ShowCalibration)
        {
            ShowControls = false;
            ShowMapModal = false;
        }
    }

    protected void ToggleControlsPanel()
    {
        ShowControls = !ShowControls;
        if (ShowControls)
        {
            ShowCalibration = false;
            ShowMapModal = false;
        }
    }

    protected void ToggleMapModal()
    {
        ShowMapModal = !ShowMapModal;
        if (ShowMapModal)
        {
            ShowCalibration = false;
            ShowControls = false;
        }
    }

    protected async Task SelectDestinationAsync(DestinationType destination)
    {
        if (_simModule is null) return;
        await _simModule.InvokeVoidAsync("setDestination", _cts.Token, (int)destination);
    }

    protected async Task EnterHighwayFromMapAsync()
    {
        ShowMapModal = false;
        await SelectDriveModeAsync(DriveMode.HighwayCruise);
    }

    protected async Task TriggerRefuelAsync()
    {
        if (_simModule is null) return;
        await _simModule.InvokeVoidAsync("triggerRefuel", _cts.Token);
    }

    protected async Task OnLeftYawChanged(ChangeEventArgs e)
    {
        LeftYawDeg = ParseDouble(e.Value);
        await PushCalibrationAsync();
    }

    protected async Task OnLeftPitchChanged(ChangeEventArgs e)
    {
        LeftPitchDeg = ParseDouble(e.Value);
        await PushCalibrationAsync();
    }

    protected async Task OnCenterYawChanged(ChangeEventArgs e)
    {
        CenterYawDeg = ParseDouble(e.Value);
        await PushCalibrationAsync();
    }

    protected async Task OnRightYawChanged(ChangeEventArgs e)
    {
        RightYawDeg = ParseDouble(e.Value);
        await PushCalibrationAsync();
    }

    protected async Task OnSeatHeightChanged(ChangeEventArgs e)
    {
        SeatHeightCm = ParseDouble(e.Value);
        await PushCalibrationAsync();
    }

    protected async Task ToggleMouseSteeringAsync(ChangeEventArgs e)
    {
        MouseSteeringEnabled = e.Value is bool b && b;
        if (_simModule is not null)
        {
            await _simModule.InvokeVoidAsync("setMouseSteering", _cts.Token, MouseSteeringEnabled);
        }
    }

    protected async Task ResetCalibrationAsync()
    {
        LeftYawDeg = 0;
        LeftPitchDeg = 0;
        CenterYawDeg = 0;
        RightYawDeg = 0;
        SeatHeightCm = 0;
        await PushCalibrationAsync();
    }

    protected async Task FinishAndOpenReportAsync()
    {
        if (!await _actionLock.WaitAsync(0, _cts.Token)) return;
        IsBusy = true;
        ShowCalibration = false;
        ShowControls = false;
        HistoryErrorMessage = null;
        IsLoadingHistory = true;

        try
        {
            await using var scope = ScopeFactory.CreateAsyncScope();
            var completeHandler = scope.ServiceProvider.GetRequiredService<CompleteSessionHandler>();
            var historyHandler = scope.ServiceProvider.GetRequiredService<GetSessionHistoryHandler>();

            var summary = await CoachSession.BuildSummaryAsync(
                new SessionFinishRequest(
                    ActiveMode,
                    ActiveTransmission,
                    LatestTelemetry.TimestampSeconds,
                    LatestTelemetry.DistanceMeters),
                _cts.Token);

            Result<DrivingSessionSummary> saveResult = await completeHandler.HandleAsync(summary, _cts.Token);
            if (saveResult.IsSuccess)
            {
                CurrentReport = saveResult.Value;
                ShowReportModal = true;
            }
            else
            {
                HistoryErrorMessage = L.Get(saveResult.Error?.MessageKey ?? LocalizationKeys.StateErrorGeneric);
            }

            Result<IReadOnlyList<DrivingSessionSummary>> historyResult = await historyHandler.HandleAsync(10, _cts.Token);
            if (historyResult.IsSuccess)
            {
                SessionHistory = historyResult.Value;
            }
            else
            {
                HistoryErrorMessage = L.Get(historyResult.Error?.MessageKey ?? LocalizationKeys.StateErrorGeneric);
            }
        }
        finally
        {
            IsLoadingHistory = false;
            IsBusy = false;
            _actionLock.Release();
        }
    }

    protected async Task StartNewSessionAsync()
    {
        if (!await _actionLock.WaitAsync(0, _cts.Token)) return;
        try
        {
            ShowReportModal = false;
            await CoachSession.ResetSessionAsync(new SessionStartRequest(ActiveMode, ActiveTransmission), _cts.Token);
            CoachState = await CoachSession.GetSnapshotAsync(_cts.Token);
            if (_simModule is not null)
            {
                await _simModule.InvokeVoidAsync("resetCar", _cts.Token);
            }
        }
        finally
        {
            _actionLock.Release();
        }
    }

    protected void CloseReportModal()
    {
        ShowReportModal = false;
    }

    private async Task PushCalibrationAsync()
    {
        if (_simModule is null) return;
        const double degToRad = Math.PI / 180.0;
        await _simModule.InvokeVoidAsync("applyCalibration", _cts.Token, new
        {
            leftYaw = LeftYawDeg * degToRad,
            leftPitch = LeftPitchDeg * degToRad,
            centerYaw = CenterYawDeg * degToRad,
            centerPitch = 0.0,
            rightYaw = RightYawDeg * degToRad,
            rightPitch = 0.0,
            seatHeightOffset = SeatHeightCm / 100.0
        });
    }

    protected string GetCoachingBannerText()
    {
        return CoachState.LatestEvent is not null
            ? L.Get(CoachState.LatestEvent.MessageKey)
            : L.Get(LocalizationKeys.CoachReady);
    }

    protected string GetActiveDrillPrompt() => ActiveMode switch
    {
        DriveMode.LaneChangeDrill => L.Get(LocalizationKeys.DrillPromptLaneChange),
        DriveMode.ReverseParkingDrill => L.Get(LocalizationKeys.DrillPromptReversePark),
        DriveMode.HighwayCruise => L.Get(LocalizationKeys.DrillPromptHighway),
        _ => L.Get(LocalizationKeys.DrillPromptFree)
    };

    protected static string FormatMapX(double wx)
    {
        double sx = 280.0 + wx * 0.72;
        return sx.ToString("0.0", CultureInfo.InvariantCulture);
    }

    protected static string FormatMapY(double wz)
    {
        double sy = 320.0 + wz * 0.68;
        return sy.ToString("0.0", CultureInfo.InvariantCulture);
    }

    protected static string FormatMapRotationDeg(double yawRad)
    {
        double deg = -(yawRad * 180.0) / Math.PI;
        return deg.ToString("0.0", CultureInfo.InvariantCulture);
    }

    protected bool TryGetActiveDestinationSvg(out string xStr, out string yStr)
    {
        (double x, double z)? coords = GetDestinationCoords(LatestTelemetry.ActiveDestination);
        if (!coords.HasValue)
        {
            xStr = string.Empty;
            yStr = string.Empty;
            return false;
        }

        xStr = FormatMapX(coords.Value.x);
        yStr = FormatMapY(coords.Value.z);
        return true;
    }

    protected string FormatDestinationDist(DestinationType dest)
    {
        (double x, double z)? coords = GetDestinationCoords(dest);
        if (!coords.HasValue) return string.Empty;
        double dx = coords.Value.x - LatestTelemetry.PlayerX;
        double dz = coords.Value.z - LatestTelemetry.PlayerZ;
        double d = Math.Sqrt(dx * dx + dz * dz);
        return string.Create(CultureInfo.InvariantCulture, $"{Math.Round(d)} m");
    }

    private static (double x, double z)? GetDestinationCoords(DestinationType dest) => dest switch
    {
        DestinationType.FuelStation => (144.0, -191.0),
        DestinationType.Highway => (0.0, -212.0),
        DestinationType.ParkingBay => (-5.0, 125.0),
        DestinationType.CityCenter => (0.0, -98.75),
        _ => null
    };

    protected string FormatSignedDegrees(double deg)
    {
        int rounded = (int)Math.Round(deg);
        return rounded == 0 ? "0°" : $"{rounded:+0;-0;0}°";
    }

    protected string FormatSteeringTurns(double deg)
    {
        double turns = Math.Abs(deg) / 360.0;
        string dir = deg < -12
            ? L.Get(LocalizationKeys.HudDirectionLeft)
            : deg > 12
                ? L.Get(LocalizationKeys.HudDirectionRight)
                : L.Get(LocalizationKeys.HudDirectionCenter);

        return string.Create(CultureInfo.InvariantCulture, $"{turns:0.0} {L.Get(LocalizationKeys.HudTurnUnit)} {dir}");
    }

    protected string FormatSteerMarkerPercent(double deg)
    {
        double clamped = Math.Clamp(deg, -SimulationDefaults.MaxSteeringWheelDegrees, SimulationDefaults.MaxSteeringWheelDegrees);
        double pct = 50.0 + (clamped / SimulationDefaults.MaxSteeringWheelDegrees) * 48.0;
        return pct.ToString("0.0", CultureInfo.InvariantCulture);
    }

    protected string FormatHeadway(double speedKmh, double? leadMeters)
    {
        if (!leadMeters.HasValue || speedKmh < 5.0)
        {
            return L.Get(LocalizationKeys.HudNoLeadVehicle);
        }

        double headway = leadMeters.Value / Math.Max(speedKmh / 3.6, 0.1);
        return string.Create(CultureInfo.InvariantCulture, $"{Math.Min(9.9, headway):0.1}{L.Get(LocalizationKeys.HudSecondsSuffix)}");
    }

    protected static string FormatDuration(double seconds)
    {
        var ts = TimeSpan.FromSeconds(Math.Max(0, seconds));
        return $"{(int)ts.TotalMinutes:00}:{ts.Seconds:00}";
    }

    protected static string GetScoreClass(int score) => score switch
    {
        >= 85 => "score-ok",
        >= 65 => "score-warn",
        _ => "score-danger"
    };

    protected static string GetSeverityCss(HabitSeverity? severity) => severity switch
    {
        HabitSeverity.Positive => "sev-positive",
        HabitSeverity.Warning => "sev-warning",
        HabitSeverity.Critical => "sev-critical",
        _ => "sev-info"
    };

    protected static string GetCategoryKey(HabitCategory category) => category switch
    {
        HabitCategory.LaneDiscipline => LocalizationKeys.CategoryLaneDiscipline,
        HabitCategory.SignalDiscipline => LocalizationKeys.CategorySignalDiscipline,
        HabitCategory.MirrorAwareness => LocalizationKeys.CategoryMirrorAwareness,
        HabitCategory.FollowingDistance => LocalizationKeys.CategoryFollowingDistance,
        HabitCategory.SpeedCompliance => LocalizationKeys.CategorySpeedCompliance,
        HabitCategory.SmoothControl => LocalizationKeys.CategorySmoothControl,
        HabitCategory.TrafficLightCompliance => LocalizationKeys.CategoryTrafficLightCompliance,
        _ => LocalizationKeys.CategoryLaneDiscipline
    };

    protected static string GetModeKey(DriveMode mode) => mode switch
    {
        DriveMode.LaneChangeDrill => LocalizationKeys.ModeLaneChange,
        DriveMode.ReverseParkingDrill => LocalizationKeys.ModeReverseParking,
        DriveMode.HighwayCruise => LocalizationKeys.ModeHighway,
        _ => LocalizationKeys.ModeFreeDrive
    };

    private static double ParseDouble(object? val)
    {
        return double.TryParse(val?.ToString(), NumberStyles.Float, CultureInfo.InvariantCulture, out double parsed)
            ? parsed
            : 0.0;
    }

    public async ValueTask DisposeAsync()
    {
        await _cts.CancelAsync();

        if (_simModule is not null)
        {
            try
            {
                await _simModule.InvokeVoidAsync("disposeSimulator");
                await _simModule.DisposeAsync();
            }
            catch (JSDisconnectedException)
            {
                // Circuit already disconnected
            }
        }

        _dotNetRef?.Dispose();
        _actionLock.Dispose();
        _cts.Dispose();
    }

    private sealed record JsInitResult(bool Ok, string? Error);
}
