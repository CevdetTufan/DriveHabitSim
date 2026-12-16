using System.Collections.Frozen;
using DriveHabitSim.Application.Abstractions;
using DriveHabitSim.Application.Constants;

namespace DriveHabitSim.Infrastructure.Localization;

public sealed class DictionaryLocalizationService : ILocalizationService
{
    private static readonly FrozenDictionary<string, string> Turkish = new Dictionary<string, string>
    {
        [LocalizationKeys.AppTitle] = "NOVA V SÜRÜŞ SİMÜLATÖRÜ",
        [LocalizationKeys.AppSubtitle] = "Gerçekçi Direksiyon & Ayna Alışkanlığı",

        [LocalizationKeys.ModeFreeDrive] = "Şehir İçi",
        [LocalizationKeys.ModeLaneChange] = "Şerit & Ayna",
        [LocalizationKeys.ModeReverseParking] = "Park & Geri",
        [LocalizationKeys.ModeHighway] = "Otoban",

        [LocalizationKeys.TransmissionAuto] = "Otomatik",
        [LocalizationKeys.TransmissionManual] = "Manuel",

        [LocalizationKeys.MirrorLeft] = "Sol Ayna [1]",
        [LocalizationKeys.MirrorCenter] = "İç Ayna [2]",
        [LocalizationKeys.MirrorRight] = "Sağ Ayna [3]",
        [LocalizationKeys.MirrorCalibrate] = "Ayna Ayarı",
        [LocalizationKeys.MirrorLeftYaw] = "Sol Ayna Yatay",
        [LocalizationKeys.MirrorLeftPitch] = "Sol Ayna Dikey",
        [LocalizationKeys.MirrorCenterYaw] = "İç Ayna Yatay",
        [LocalizationKeys.MirrorCenterPitch] = "İç Ayna Dikey",
        [LocalizationKeys.MirrorRightYaw] = "Sağ Ayna Yatay",
        [LocalizationKeys.MirrorRightPitch] = "Sağ Ayna Dikey",
        [LocalizationKeys.SeatHeight] = "Koltuk Yüksekliği",
        [LocalizationKeys.MouseSteering] = "Fare ile Direksiyon [M]",
        [LocalizationKeys.ResetCalibration] = "Ayarları Sıfırla",

        [LocalizationKeys.ButtonMute] = "Sesi Kapat",
        [LocalizationKeys.ButtonUnmute] = "Sesi Aç",
        [LocalizationKeys.ButtonControls] = "Kontroller",
        [LocalizationKeys.ButtonFinishSession] = "Raporu Bitir",
        [LocalizationKeys.ButtonNewSession] = "Yeni Sürüş",
        [LocalizationKeys.ButtonClose] = "Kapat",
        [LocalizationKeys.ButtonResetPosition] = "Konumu Sıfırla",
        [LocalizationKeys.ButtonMap] = "Harita [N]",

        [LocalizationKeys.MapTitle] = "Bölge Haritası & Navigasyon",
        [LocalizationKeys.MapSelectDestination] = "Rota Hedefi Seçin",
        [LocalizationKeys.MapDestFuel] = "Akaryakıt İstasyonu (O-4)",
        [LocalizationKeys.MapDestHighway] = "O-4 Otoyolu (120 km/s)",
        [LocalizationKeys.MapDestParking] = "Park Çalışma Alanı",
        [LocalizationKeys.MapDestCity] = "Şehir Merkezi Bulvarı",
        [LocalizationKeys.MapDistanceAway] = "Hedefe Mesafe",
        [LocalizationKeys.MapYouAreHere] = "Araç Konumu",
        [LocalizationKeys.MapLegendCity] = "Şehir İçi (50-70)",
        [LocalizationKeys.MapLegendHighway] = "O-4 Otoyol (120)",
        [LocalizationKeys.MapLegendFuel] = "OtoPetrol İstasyonu",
        [LocalizationKeys.MapGoHighway] = "Otobana Çık",

        [LocalizationKeys.HudScore] = "SÜRÜŞ PUANI",
        [LocalizationKeys.HudSteeringAngle] = "DİREKSİYON",
        [LocalizationKeys.HudSteeringTurns] = "TUR",
        [LocalizationKeys.HudTurnUnit] = "tur",
        [LocalizationKeys.HudDirectionLeft] = "SOL",
        [LocalizationKeys.HudDirectionRight] = "SAĞ",
        [LocalizationKeys.HudDirectionCenter] = "DÜZ",
        [LocalizationKeys.HudThrottle] = "GAZ",
        [LocalizationKeys.HudBrake] = "FREN",
        [LocalizationKeys.HudSpeedLimit] = "LİMİT",
        [LocalizationKeys.HudFollowingDistance] = "TAKİP",
        [LocalizationKeys.HudMirrorTimer] = "AYNA",
        [LocalizationKeys.HudSecondsSuffix] = "sn",
        [LocalizationKeys.HudNoLeadVehicle] = "Açık",
        [LocalizationKeys.HudSpeedUnit] = "km/s",
        [LocalizationKeys.HudRpmUnit] = "d/dk",
        [LocalizationKeys.HudGearLabel] = "VİTES",
        [LocalizationKeys.HudFuel] = "YAKIT",
        [LocalizationKeys.HudRefuelPrompt] = "OtoPetrol · Pompa Hazır",
        [LocalizationKeys.HudRefuelAction] = "Depoyu Doldur [F]",
        [LocalizationKeys.HudRefuelingNow] = "Yakıt dolduruluyor...",
        [LocalizationKeys.HudRefuelStopFirst] = "Yakıt almak için pompanın yanında tam durun.",
        [LocalizationKeys.HudOnHighway] = "O-4 OTOYOL",
        [LocalizationKeys.HudInCity] = "ŞEHİR İÇİ",
        [LocalizationKeys.HudDestination] = "ROTA",

        [LocalizationKeys.DrillPromptFree] = "Şehir turu: şerit çizgisini koru, düzenli ayna kontrolü (1/2/3) yap ve ışıklara uy.",
        [LocalizationKeys.DrillPromptLaneChange] = "Şerit değiştirme pratiği: Önce Ayna (1/3) → Sinyal (Q/E) → Kör nokta kontrolü → Yumuşak direksiyon.",
        [LocalizationKeys.DrillPromptReversePark] = "Geri park alanı: R vitese geç, sağ/sol yan aynalarla (1/3) sarı çizgileri hizala ve çok turlu direksiyon kullan.",
        [LocalizationKeys.DrillPromptHighway] = "O-4 Otoyol (120 km/s): Sağ şeridi kullan, sollarken ayna/sinyal ver; yakıt için sağdaki OtoPetrol çıkışına gir.",

        [LocalizationKeys.CoachReady] = "Nova V hazır. Emniyetli sürüş için aynaları kontrol edin.",
        [LocalizationKeys.CoachMsmGood] = "Harika şerit değişimi: Ayna, sinyal ve yumuşak manevra senkronize.",
        [LocalizationKeys.CoachMsmBlindSpot] = "Dikkat! Yan aynadaki kör nokta uyarısı aktifken şerit değiştirdiniz.",
        [LocalizationKeys.CoachMsmNoSignal] = "Şerit değiştirirken sinyal (Q / E) vermeyi unuttunuz.",
        [LocalizationKeys.CoachMsmNoMirror] = "Şerit değiştirmeden önce ilgili yan aynaya (1 veya 3) bakmadınız.",
        [LocalizationKeys.CoachLaneDrift] = "Şerit çizgisine yaklaştınız; direksiyonu merkeze doğru yumuşakça toplayın.",
        [LocalizationKeys.CoachSpeedCritical] = "Hız sınırını ciddi oranda aştınız! Yavaşlayın.",
        [LocalizationKeys.CoachSpeedWarning] = "Hız limitinin üzerindesiniz, gazı azaltın.",
        [LocalizationKeys.CoachFollowTooClose] = "Öndeki araca takip mesafesi 2 saniyenin altına düştü.",
        [LocalizationKeys.CoachMirrorCheckReminder] = "Uzun süredir ayna kontrolü yapmadınız (1 / 2 / 3 tuşları ile kontrol edin).",
        [LocalizationKeys.CoachMirrorGoodCheck] = "Düzenli ayna kontrolü alışkanlığı onaylandı.",
        [LocalizationKeys.CoachSmoothHarshBrake] = "Ani fren tespit edildi; duruşlardan önce erken ve kademeli frenleyin.",
        [LocalizationKeys.CoachSmoothHarshTurn] = "Direksiyonu bu hızda çok sert kırdınız; daha yumuşak açı verin.",
        [LocalizationKeys.CoachTrafficRedLight] = "Kırmızı ışık ihlali! Dur çizgisinde beklemelisiniz.",
        [LocalizationKeys.CoachCollision] = "Temas tespit edildi! Çevreyi ve yan aynaları kontrol edin.",
        [LocalizationKeys.CoachFuelLow] = "Yakıt seviyesi %20'nin altında! Haritadan Akaryakıt İstasyonu'na rota çizin.",
        [LocalizationKeys.CoachFuelRefueled] = "Depo dolduruldu (39.0 L). İpucu: İstasyonlarda el frenini (Space) çekmeyi unutmayın.",
        [LocalizationKeys.CoachFuelRefueledSafe] = "Emniyetli yakıt dolumu tamamlandı (El freni aktif, 39.0 L).",

        [LocalizationKeys.CategoryLaneDiscipline] = "Şerit Disiplini",
        [LocalizationKeys.CategorySignalDiscipline] = "Sinyal Kullanımı",
        [LocalizationKeys.CategoryMirrorAwareness] = "Ayna & Kör Nokta",
        [LocalizationKeys.CategoryFollowingDistance] = "Takip Mesafesi",
        [LocalizationKeys.CategorySpeedCompliance] = "Hız Limiti Uyumu",
        [LocalizationKeys.CategorySmoothControl] = "Yumuşak Direksiyon & Fren",
        [LocalizationKeys.CategoryTrafficLightCompliance] = "Trafik Işıkları",

        [LocalizationKeys.ControlsTitle] = "Sürüş Kontrolleri (Nova V)",
        [LocalizationKeys.ControlsThrottleBrake] = "Gaz / Fren",
        [LocalizationKeys.ControlsSteer] = "Direksiyon (-450° / +450°)",
        [LocalizationKeys.ControlsSignals] = "Sol / Sağ / Dörtlü Sinyal",
        [LocalizationKeys.ControlsMirrors] = "Sol / İç / Sağ Ayna Bakışı",
        [LocalizationKeys.ControlsGears] = "Manuel Vites Yükselt / Düşür",
        [LocalizationKeys.ControlsReverseAuto] = "Otomatik Geri (R) / İleri (D)",
        [LocalizationKeys.ControlsHandbrake] = "El Freni",
        [LocalizationKeys.ControlsLightsHorn] = "Far / Korna",
        [LocalizationKeys.ControlsLookReset] = "Kabin Bakışı (Sürükle) / Sıfırla",
        [LocalizationKeys.ControlsMapRefuel] = "Harita / Yakıt Doldur",

        [LocalizationKeys.ReportTitle] = "Sürüş Alışkanlığı Değerlendirme Raporu",
        [LocalizationKeys.ReportOverallScore] = "Genel Puan",
        [LocalizationKeys.ReportGrade] = "Derece",
        [LocalizationKeys.ReportDuration] = "Süre",
        [LocalizationKeys.ReportDistance] = "Mesafe",
        [LocalizationKeys.ReportCategoryBreakdown] = "Alışkanlık Dağılımı",
        [LocalizationKeys.ReportRecentEvents] = "Son Sürüş Olayları",
        [LocalizationKeys.ReportHistoryTitle] = "Tamamlanan Oturumlar",
        [LocalizationKeys.ReportNoEvents] = "Henüz kaydedilmiş bir sürüş uyarısı veya olayı yok.",

        [LocalizationKeys.StateLoading] = "Yükleniyor...",
        [LocalizationKeys.StateEmptyHistory] = "Henüz tamamlanmış sürüş kaydı bulunmuyor.",
        [LocalizationKeys.StateErrorGeneric] = "İşlem sırasında beklenmeyen bir hata oluştu.",
        [LocalizationKeys.StateWebGlError] = "3D WebGL sürücüsü başlatılamadı. Tarayıcı donanım hızlandırmasını kontrol edin.",

        [LocalizationKeys.JsClusterLimit] = "LİMİT",
        [LocalizationKeys.JsNavReady] = "DRIVELINK NAV",
        [LocalizationKeys.JsNavParking] = "PARK ALANI",
        [LocalizationKeys.JsNavFuel] = "OTOPETROL",
        [LocalizationKeys.JsNavHighway] = "O-4 OTOYOL",
        [LocalizationKeys.JsBlindSpotAlert] = "KÖR NOKTA",
        [LocalizationKeys.JsParkingDist] = "MESAFE"
    }.ToFrozenDictionary();

    private static readonly FrozenDictionary<string, string> English = new Dictionary<string, string>
    {
        [LocalizationKeys.AppTitle] = "NOVA V DRIVING SIMULATOR",
        [LocalizationKeys.AppSubtitle] = "Realistic Steering & Mirror Habit Coach",

        [LocalizationKeys.ModeFreeDrive] = "City Drive",
        [LocalizationKeys.ModeLaneChange] = "Lane & Mirror",
        [LocalizationKeys.ModeReverseParking] = "Reverse Park",
        [LocalizationKeys.ModeHighway] = "Motorway",

        [LocalizationKeys.TransmissionAuto] = "Automatic",
        [LocalizationKeys.TransmissionManual] = "Manual",

        [LocalizationKeys.MirrorLeft] = "Left Mirror [1]",
        [LocalizationKeys.MirrorCenter] = "Rear Mirror [2]",
        [LocalizationKeys.MirrorRight] = "Right Mirror [3]",
        [LocalizationKeys.MirrorCalibrate] = "Mirrors",
        [LocalizationKeys.MirrorLeftYaw] = "Left Mirror Yaw",
        [LocalizationKeys.MirrorLeftPitch] = "Left Mirror Pitch",
        [LocalizationKeys.MirrorCenterYaw] = "Center Mirror Yaw",
        [LocalizationKeys.MirrorCenterPitch] = "Center Mirror Pitch",
        [LocalizationKeys.MirrorRightYaw] = "Right Mirror Yaw",
        [LocalizationKeys.MirrorRightPitch] = "Right Mirror Pitch",
        [LocalizationKeys.SeatHeight] = "Seat Height",
        [LocalizationKeys.MouseSteering] = "Mouse Steering [M]",
        [LocalizationKeys.ResetCalibration] = "Reset Calibration",

        [LocalizationKeys.ButtonMute] = "Mute Audio",
        [LocalizationKeys.ButtonUnmute] = "Unmute Audio",
        [LocalizationKeys.ButtonControls] = "Controls",
        [LocalizationKeys.ButtonFinishSession] = "Finish & Report",
        [LocalizationKeys.ButtonNewSession] = "New Session",
        [LocalizationKeys.ButtonClose] = "Close",
        [LocalizationKeys.ButtonResetPosition] = "Reset Car",
        [LocalizationKeys.ButtonMap] = "Map [N]",

        [LocalizationKeys.MapTitle] = "Regional Map & Navigation",
        [LocalizationKeys.MapSelectDestination] = "Select Destination",
        [LocalizationKeys.MapDestFuel] = "Petrol Station (O-4)",
        [LocalizationKeys.MapDestHighway] = "O-4 Motorway (120 km/h)",
        [LocalizationKeys.MapDestParking] = "Parking Practice Bay",
        [LocalizationKeys.MapDestCity] = "City Center Boulevard",
        [LocalizationKeys.MapDistanceAway] = "Distance to Target",
        [LocalizationKeys.MapYouAreHere] = "Vehicle Position",
        [LocalizationKeys.MapLegendCity] = "City Roads (50-70)",
        [LocalizationKeys.MapLegendHighway] = "O-4 Motorway (120)",
        [LocalizationKeys.MapLegendFuel] = "OtoPetrol Station",
        [LocalizationKeys.MapGoHighway] = "Enter Motorway",

        [LocalizationKeys.HudScore] = "HABIT SCORE",
        [LocalizationKeys.HudSteeringAngle] = "STEERING",
        [LocalizationKeys.HudSteeringTurns] = "TURNS",
        [LocalizationKeys.HudTurnUnit] = "turns",
        [LocalizationKeys.HudDirectionLeft] = "LEFT",
        [LocalizationKeys.HudDirectionRight] = "RIGHT",
        [LocalizationKeys.HudDirectionCenter] = "CENTER",
        [LocalizationKeys.HudThrottle] = "THROTTLE",
        [LocalizationKeys.HudBrake] = "BRAKE",
        [LocalizationKeys.HudSpeedLimit] = "LIMIT",
        [LocalizationKeys.HudFollowingDistance] = "HEADWAY",
        [LocalizationKeys.HudMirrorTimer] = "MIRROR",
        [LocalizationKeys.HudSecondsSuffix] = "s",
        [LocalizationKeys.HudNoLeadVehicle] = "Clear",
        [LocalizationKeys.HudSpeedUnit] = "km/h",
        [LocalizationKeys.HudRpmUnit] = "rpm",
        [LocalizationKeys.HudGearLabel] = "GEAR",
        [LocalizationKeys.HudFuel] = "FUEL",
        [LocalizationKeys.HudRefuelPrompt] = "OtoPetrol · Pump Ready",
        [LocalizationKeys.HudRefuelAction] = "Refuel Tank [F]",
        [LocalizationKeys.HudRefuelingNow] = "Refueling...",
        [LocalizationKeys.HudRefuelStopFirst] = "Come to a full stop beside the fuel pump to refuel.",
        [LocalizationKeys.HudOnHighway] = "O-4 MOTORWAY",
        [LocalizationKeys.HudInCity] = "CITY",
        [LocalizationKeys.HudDestination] = "ROUTE",

        [LocalizationKeys.DrillPromptFree] = "City circuit: keep centered in your lane, scan mirrors regularly (1/2/3), and obey signals.",
        [LocalizationKeys.DrillPromptLaneChange] = "Lane change habit: Mirror (1/3) → Signal (Q/E) → Blind-spot check → Smooth steering input.",
        [LocalizationKeys.DrillPromptReversePark] = "Reverse parking bay: engage R, align yellow bay lines in left/right wing mirrors (1/3), use multi-turn steering.",
        [LocalizationKeys.DrillPromptHighway] = "O-4 Motorway (120 km/h): keep right except to pass; take the right exit ahead to OtoPetrol to refuel.",

        [LocalizationKeys.CoachReady] = "Nova V ready. Check your mirrors before moving off.",
        [LocalizationKeys.CoachMsmGood] = "Clean lane change: Mirror, Signal, and Smooth steering synchronized.",
        [LocalizationKeys.CoachMsmBlindSpot] = "Warning! Changed lanes while side mirror blind-spot alert was active.",
        [LocalizationKeys.CoachMsmNoSignal] = "Missed turn indicator (Q / E) before changing lanes.",
        [LocalizationKeys.CoachMsmNoMirror] = "Did not check the corresponding side mirror (1 or 3) before changing lanes.",
        [LocalizationKeys.CoachLaneDrift] = "Drifting toward lane boundary; guide the steering wheel gently back to center.",
        [LocalizationKeys.CoachSpeedCritical] = "Significantly above speed limit! Slow down immediately.",
        [LocalizationKeys.CoachSpeedWarning] = "Above the posted speed limit; ease off the throttle.",
        [LocalizationKeys.CoachFollowTooClose] = "Following distance dropped below the 2-second safety rule.",
        [LocalizationKeys.CoachMirrorCheckReminder] = "Periodic mirror scan overdue (use keys 1 / 2 / 3).",
        [LocalizationKeys.CoachMirrorGoodCheck] = "Good proactive mirror check habit.",
        [LocalizationKeys.CoachSmoothHarshBrake] = "Abrupt braking detected; brake earlier and more progressively.",
        [LocalizationKeys.CoachSmoothHarshTurn] = "Steering input too sharp for this speed; use smoother turns.",
        [LocalizationKeys.CoachTrafficRedLight] = "Red light violation! Stop behind the white stop line.",
        [LocalizationKeys.CoachCollision] = "Contact detected! Check surroundings and side mirrors.",
        [LocalizationKeys.CoachFuelLow] = "Low fuel (<20%)! Set Petrol Station as destination on the Map [N].",
        [LocalizationKeys.CoachFuelRefueled] = "Tank refueled (39.0 L). Tip: engage handbrake (Space) at fuel pumps.",
        [LocalizationKeys.CoachFuelRefueledSafe] = "Safe refuel completed (Handbrake engaged, 39.0 L).",

        [LocalizationKeys.CategoryLaneDiscipline] = "Lane Discipline",
        [LocalizationKeys.CategorySignalDiscipline] = "Signal Discipline",
        [LocalizationKeys.CategoryMirrorAwareness] = "Mirrors & Blind Spot",
        [LocalizationKeys.CategoryFollowingDistance] = "Following Distance",
        [LocalizationKeys.CategorySpeedCompliance] = "Speed Compliance",
        [LocalizationKeys.CategorySmoothControl] = "Smooth Control",
        [LocalizationKeys.CategoryTrafficLightCompliance] = "Traffic Lights",

        [LocalizationKeys.ControlsTitle] = "Driving Controls (Nova V)",
        [LocalizationKeys.ControlsThrottleBrake] = "Throttle / Brake",
        [LocalizationKeys.ControlsSteer] = "Steering (-450° / +450°)",
        [LocalizationKeys.ControlsSignals] = "Left / Right / Hazard Indicators",
        [LocalizationKeys.ControlsMirrors] = "Glance Left / Center / Right Mirror",
        [LocalizationKeys.ControlsGears] = "Manual Shift Up / Down",
        [LocalizationKeys.ControlsReverseAuto] = "Auto Reverse (R) / Drive (D)",
        [LocalizationKeys.ControlsHandbrake] = "Handbrake",
        [LocalizationKeys.ControlsLightsHorn] = "Headlights / Horn",
        [LocalizationKeys.ControlsLookReset] = "Cabin Look (Drag) / Reset View",
        [LocalizationKeys.ControlsMapRefuel] = "Map / Refuel at Pump",

        [LocalizationKeys.ReportTitle] = "Driving Habit Evaluation Report",
        [LocalizationKeys.ReportOverallScore] = "Overall Score",
        [LocalizationKeys.ReportGrade] = "Grade",
        [LocalizationKeys.ReportDuration] = "Duration",
        [LocalizationKeys.ReportDistance] = "Distance",
        [LocalizationKeys.ReportCategoryBreakdown] = "Habit Breakdown",
        [LocalizationKeys.ReportRecentEvents] = "Recent Events",
        [LocalizationKeys.ReportHistoryTitle] = "Completed Sessions",
        [LocalizationKeys.ReportNoEvents] = "No coaching events recorded in this session yet.",

        [LocalizationKeys.StateLoading] = "Loading...",
        [LocalizationKeys.StateEmptyHistory] = "No completed driving sessions yet.",
        [LocalizationKeys.StateErrorGeneric] = "An unexpected error occurred.",
        [LocalizationKeys.StateWebGlError] = "Could not initialize 3D WebGL context. Check browser hardware acceleration.",

        [LocalizationKeys.JsClusterLimit] = "LIMIT",
        [LocalizationKeys.JsNavReady] = "DRIVELINK NAV",
        [LocalizationKeys.JsNavParking] = "PARKING BAY",
        [LocalizationKeys.JsNavFuel] = "OTOPETROL",
        [LocalizationKeys.JsNavHighway] = "O-4 MOTORWAY",
        [LocalizationKeys.JsBlindSpotAlert] = "BLIND SPOT",
        [LocalizationKeys.JsParkingDist] = "CLEARANCE"
    }.ToFrozenDictionary();

    public string CurrentCulture { get; private set; } = SimulationDefaults.DefaultLanguage;

    public void SetCulture(string culture)
    {
        CurrentCulture = string.Equals(culture, SimulationDefaults.EnglishLanguage, StringComparison.OrdinalIgnoreCase)
            ? SimulationDefaults.EnglishLanguage
            : SimulationDefaults.DefaultLanguage;
    }

    public string Get(string key)
    {
        FrozenDictionary<string, string> dict = CurrentCulture == SimulationDefaults.EnglishLanguage ? English : Turkish;
        return dict.TryGetValue(key, out string? value) ? value : key;
    }

    public IReadOnlyDictionary<string, string> GetClientLabels()
    {
        return CurrentCulture == SimulationDefaults.EnglishLanguage ? English : Turkish;
    }
}
