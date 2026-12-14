# Install dependencies
install:
    pnpm install

# Run the local Hugo server using Docker
serve:
    docker run --rm -v "$(pwd)":/project -p 1313:1313 ghcr.io/gohugoio/hugo:v0.171.0 server --buildDrafts --buildFuture --bind 0.0.0.0

# Convert images in a directory to WebP
convert-images DIR:
    ./scripts/convert_images.sh {{DIR}}

# Refresh the wine list from the published Google Sheet
update-wines:
    curl -fsSL "https://docs.google.com/spreadsheets/d/e/2PACX-1vSfbys5_Eo7DZ4eUEOTrmfTG5imWB4ejgbXeO1Tuk-BZ98noTQm9LL5rKhQ_3d0vX-6zlurOG59ACeZ/pub?output=csv" -o assets/data/wines.csv.tmp
    mv assets/data/wines.csv.tmp assets/data/wines.csv

# Format files with Biome
format:
    pnpm exec biome format --write .

# Lint files with Biome and Rumdl
lint:
    pnpm exec biome lint .
    pnpm exec rumdl check .

# Format and lint all files
check: format lint
