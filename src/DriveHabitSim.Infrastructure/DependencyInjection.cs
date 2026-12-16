using DriveHabitSim.Application.Abstractions;
using DriveHabitSim.Application.UseCases;
using DriveHabitSim.Infrastructure.Localization;
using DriveHabitSim.Infrastructure.Persistence;
using Microsoft.Extensions.DependencyInjection;

namespace DriveHabitSim.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddDriveHabitSimInfrastructure(this IServiceCollection services)
    {
        services.AddSingleton<ISessionHistoryRepository, InMemorySessionHistoryRepository>();
        services.AddScoped<ILocalizationService, DictionaryLocalizationService>();
        services.AddScoped<DrivingCoachSessionService>();
        services.AddScoped<CompleteSessionHandler>();
        services.AddScoped<GetSessionHistoryHandler>();
        return services;
    }
}
