# Use a imagem base do Alpine para ter um container leve
FROM python:3.9-alpine

# Instale o SQLite (geralmente já vem no Alpine, mas vamos garantir)
RUN apk add --no-cache sqlite

# Defina o diretório de trabalho
WORKDIR /app

# Comando para iniciar o SQLite
CMD ["sqlite3", "/app/database.db"]
