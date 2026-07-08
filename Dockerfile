FROM php:8.1-apache

LABEL maintainer="SaaS Facturation Pro"
LABEL description="CodeIgniter 3 Backend"

# Installer les extensions PHP nécessaires et les outils
RUN apt-get update && apt-get install -y unzip && \
    docker-php-ext-install mysqli pdo pdo_mysql && \
    a2enmod rewrite headers && \
    rm -rf /var/lib/apt/lists/*

# Copier la configuration Apache
COPY .docker/apache/ci3.conf /etc/apache2/sites-available/000-default.conf

# Configurer PHP
COPY .docker/php/php.ini /usr/local/etc/php/conf.d/custom.ini

# Définir le répertoire de travail
WORKDIR /var/www/html

# Télécharger et installer CodeIgniter 3
ADD https://github.com/bcit-ci/CodeIgniter/archive/refs/tags/3.1.13.zip /tmp/ci3.zip
RUN unzip -q /tmp/ci3.zip -d /tmp/ci3 && \
    mv /tmp/ci3/CodeIgniter-3.1.13/system /var/www/html/system && \
    rm -rf /tmp/ci3 /tmp/ci3.zip

# Copier les fichiers de l'application
COPY index.php /var/www/html/
COPY .htaccess /var/www/html/
COPY application/ /var/www/html/application/

# Créer les répertoires pour les caches/logs
RUN mkdir -p /var/www/html/application/cache && \
    mkdir -p /var/www/html/application/logs && \
    chmod -R 777 /var/www/html/application/cache && \
    chmod -R 777 /var/www/html/application/logs

# Créer un répertoire pour le build React
RUN mkdir -p /var/www/html/public/dist

# Exposer le port 80
EXPOSE 80

CMD ["apache2-foreground"]
