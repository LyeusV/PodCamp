FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /app

# Copy solution and project files
COPY PodCamp.sln .
COPY PodCamp.API/PodCamp.API.csproj PodCamp.API/
COPY PodCamp.Core/PodCamp.Core.csproj PodCamp.Core/
COPY PodCamp.Infrastructure/PodCamp.Infrastructure.csproj PodCamp.Infrastructure/

# Restore
RUN dotnet restore

# Copy everything and build
COPY . .
RUN dotnet publish PodCamp.API/PodCamp.API.csproj -c Release -o /out

# Runtime
FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
COPY --from=build /out .
EXPOSE 5000
ENV ASPNETCORE_URLS=http://+:5000
ENTRYPOINT ["dotnet", "PodCamp.API.dll"]
