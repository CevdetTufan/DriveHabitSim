namespace DriveHabitSim.Application.Abstractions;

public interface ILocalizationService
{
    string CurrentCulture { get; }
    void SetCulture(string culture);
    string Get(string key);
    IReadOnlyDictionary<string, string> GetClientLabels();
}
