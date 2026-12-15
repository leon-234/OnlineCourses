#!/bin/bash

# Запускаем JSON Server в фоне
npx json-server --watch db.json --port 3001 &

# Ждём, пока JSON Server запустится
sleep 3

# Запускаем NestJS
npm run start:prod
