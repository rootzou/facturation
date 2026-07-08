@echo off
REM Script de démarrage Docker pour SaaS Facturation Pro
REM Utilisation: docker-start [command]
REM   build    - Construire et démarrer
REM   start    - Démarrer les conteneurs
REM   stop     - Arrêter les conteneurs
REM   restart  - Redémarrer
REM   logs     - Voir les logs
REM   down     - Arrêter et supprimer les conteneurs

if "%1"=="build" (
    docker-compose up --build -d
    echo Application demarree !
    echo Frontend: http://localhost:3000
    echo Backend:  http://localhost:8080/api
    echo DB Admin: http://localhost:8081
    goto :eof
)

if "%1"=="start" (
    docker-compose start
    goto :eof
)

if "%1"=="stop" (
    docker-compose stop
    goto :eof
)

if "%1"=="restart" (
    docker-compose restart
    goto :eof
)

if "%1"=="logs" (
    docker-compose logs -f
    goto :eof
)

if "%1"=="down" (
    docker-compose down -v
    goto :eof
)

echo Usage: docker-start [build^|start^|stop^|restart^|logs^|down]
echo   build  - Construire et demarrer (1ere fois)
echo   start  - Demarrer les conteneurs
echo   stop   - Arreter les conteneurs
echo   logs   - Voir les logs en direct
echo   down   - Arreter et tout supprimer
