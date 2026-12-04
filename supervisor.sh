#!/data/data/com.termux/files/usr/bin/bash

while true; do
    echo ""
    echo "🌸 Iniciando YUMI BOT..."
    node index.js
    CODIGO=$?

    if [ "$CODIGO" -eq 75 ]; then
        echo "🔄 Reiniciando YUMI BOT..."
        sleep 2
        continue
    fi

    echo "🌸 YUMI BOT foi encerrada."
    exit "$CODIGO"
done
