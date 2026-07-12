#!/bin/sh

# Директории
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PACKAGE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"        # 🔥 ИСПРАВЛЕНО: scripts/.. = grpc-contracts
PROTO_DIR="$PACKAGE_DIR/contracts"
OUT_DIR="$PACKAGE_DIR/src/types"
GOOGLE_PROTO_DIR="$PACKAGE_DIR/node_modules/google-proto-files"

# Цвета для вывода
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "${BLUE}🔍 Generating TypeScript types from proto files...${NC}"
echo "${BLUE}📁 PACKAGE_DIR: $PACKAGE_DIR${NC}"
echo "${BLUE}📁 PROTO_DIR: $PROTO_DIR${NC}"
echo "${BLUE}📁 OUT_DIR: $OUT_DIR${NC}"
echo "${BLUE}📁 GOOGLE_PROTO_DIR: $GOOGLE_PROTO_DIR${NC}"

# Проверяем наличие protoc
if ! command -v protoc >/dev/null 2>&1; then
  echo "${RED}❌ Error: protoc not installed${NC}"
  exit 1
fi

# Проверяем наличие плагина ts-proto
TS_PROTO_PLUGIN="$PACKAGE_DIR/node_modules/.bin/protoc-gen-ts_proto"
echo "${BLUE}🔍 Looking for ts-proto plugin at: $TS_PROTO_PLUGIN${NC}"

if [ ! -f "$TS_PROTO_PLUGIN" ]; then
  echo "${RED}❌ Error: ts-proto plugin not found at $TS_PROTO_PLUGIN${NC}"
  echo "${YELLOW}   Contents of $PACKAGE_DIR/node_modules/.bin:${NC}"
  ls -la "$PACKAGE_DIR/node_modules/.bin" 2>/dev/null || echo "   Directory not found"
  echo ""
  echo "${YELLOW}   Please install ts-proto in this package:${NC}"
  echo "   cd $PACKAGE_DIR"
  echo "   pnpm add -D ts-proto"
  exit 1
fi

# Создаем папку для google proto если её нет
mkdir -p "$GOOGLE_PROTO_DIR/google/protobuf"

# Проверяем наличие google proto файлов
echo "${BLUE}📦 Checking Google proto files...${NC}"

# Функция для скачивания proto файлов
download_google_proto() {
  local filename=$1
  local url="https://raw.githubusercontent.com/protocolbuffers/protobuf/main/src/google/protobuf/${filename}"
  
  if [ ! -f "$GOOGLE_PROTO_DIR/google/protobuf/$filename" ]; then
    echo "${YELLOW}   Downloading $filename...${NC}"
    curl -sSL -o "$GOOGLE_PROTO_DIR/google/protobuf/$filename" "$url"
    if [ $? -eq 0 ]; then
      echo "${GREEN}   ✅ Downloaded $filename${NC}"
    else
      echo "${RED}   ❌ Failed to download $filename${NC}"
    fi
  fi
}

# Скачиваем необходимые proto файлы
download_google_proto "timestamp.proto"
download_google_proto "wrappers.proto"
download_google_proto "empty.proto"

echo "${GREEN}✅ Google proto files ready${NC}"

# Очищаем предыдущие сгенерированные файлы
rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

# Находим все proto файлы
if [ -d "$PROTO_DIR" ]; then
  PROTO_FILES=$(find "$PROTO_DIR" -name "*.proto" -type f | sort)
else
  echo "${RED}❌ Proto directory not found: $PROTO_DIR${NC}"
  exit 1
fi

if [ -z "$PROTO_FILES" ]; then
  echo "${RED}❌ No proto files found in $PROTO_DIR${NC}"
  exit 1
fi

echo "${BLUE}📄 Found proto files:${NC}"
for file in $PROTO_FILES; do
  echo "   - $(basename $file)"
done

echo ""
echo "${BLUE}⚙️  Generating types...${NC}"

# Генерация TS типов для всех proto файлов
protoc \
  --plugin="$TS_PROTO_PLUGIN" \
  --ts_proto_out="$OUT_DIR" \
  --ts_proto_opt=nestJs=true \
  --ts_proto_opt=outputServices=grpc-js \
  --ts_proto_opt=esModuleInterop=true \
  --ts_proto_opt=forceLong=string \
  --ts_proto_opt=useOptionals=messages \
  --ts_proto_opt=addGrpcMetadata=true \
  --ts_proto_opt=snakeToCamel=false \
  --ts_proto_opt=addNestjsRestParameter=true \
  --proto_path="$PROTO_DIR" \
  --proto_path="$GOOGLE_PROTO_DIR" \
  $PROTO_FILES

# Проверяем успешность генерации
if [ $? -eq 0 ]; then
  echo "${GREEN}✅ Successfully generated TypeScript types!${NC}"
  echo ""
  echo "${BLUE}📁 Generated files in $OUT_DIR:${NC}"
  
  # Показываем сгенерированные файлы
  find "$OUT_DIR" -name "*.ts" -not -path "*/google/*" 2>/dev/null | while read -r file; do
    echo "   - ${file#$OUT_DIR/}"
  done
  
  # Считаем количество сгенерированных файлов
  COUNT=$(find "$OUT_DIR" -name "*.ts" -not -path "*/google/*" 2>/dev/null | wc -l | tr -d ' ')
  echo ""
  echo "${GREEN}📊 Total: $COUNT TypeScript files generated${NC}"
else
  echo "${RED}❌ Error generating types${NC}"
  exit 1
fi