using System.Reflection;
using DriveHabitSim.Application.Constants;
using DriveHabitSim.Infrastructure.Localization;

namespace DriveHabitSim.Tests;

public sealed class LocalizationServiceTests
{
    [Theory]
    [InlineData("tr")]
    [InlineData("en")]
    public void EveryLocalizationKey_IsDefinedAndNonEmpty(string culture)
    {
        var service = new DictionaryLocalizationService();
        service.SetCulture(culture);

        FieldInfo[] keyFields = typeof(LocalizationKeys)
            .GetFields(BindingFlags.Public | BindingFlags.Static | BindingFlags.FlattenHierarchy);

        Assert.NotEmpty(keyFields);

        foreach (FieldInfo field in keyFields)
        {
            string? key = field.GetValue(null) as string;
            Assert.False(string.IsNullOrWhiteSpace(key));

            string localized = service.Get(key!);
            Assert.False(string.IsNullOrWhiteSpace(localized));
            Assert.NotEqual(key, localized);
        }
    }
}
