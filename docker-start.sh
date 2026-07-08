#!/bin/bash
# Script de démarrage Docker pour SaaS Facturation Pro
# Usage: ./docker-start.sh [command]

COMMAND=${1:-help}

case $COMMAND in
  build)
    docker-compose up --build -d
    echo "Application démarrée !"
    echo "Frontend: http://localhost:3000"
    echo "Backend:  http://localhost:8080/api"
    echo "DB Admin: http://localhost:8081"
    ;;
  start)
    docker-compose start
    ;;
  stop)
    docker-compose stop
    ;;
  restart)
    docker-compose restart
    ;;
  logs)
    docker-compose logs -f
    ;;
  down)
    docker-compose down -v
    ;;
  *)
    echo "Usage: $0 {build|start|stop|restart|logs|down}"
    echo "  build  - Build & start (first time)"
    echo "  start  - Start containers"
    echo "  stop   - Stop containers"
    echo "  logs   - Tail logs"
    echo "  down   - Stop & remove everything"
    ;;
esac
