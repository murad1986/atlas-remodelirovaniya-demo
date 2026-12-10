# Nano Banana 3 Parallax Layers Drop-in Directory

Разместите сюда сгенерированные через скилл `nano-banana-parallax` прозрачные WebP-слои (≤ 400 КБ, L3 ≤ 700 КБ) с именованием:

- `{bone}_L3_bone.webp` — изолированная кость (78% высоты кадра, 16:9, настоящий альфа-канал)
- `{bone}_L4_glow.webp` — свечение зон роста янтарём (`#F2A541`), референс L3 (допуск ≤ 4 px в 4K)

Список `{bone}`: `fibula`, `tibia`, `femur`, `radius`, `ulna`, `humerus`, `clavicle`, `pelvis`, `hand`, `foot`.

Компонент `BoneArtwork.tsx` автоматически подхватывает файлы из `./layers/{bone}_L3_bone.webp` и `./layers/{bone}_L4_glow.webp` без изменения кода. До появления растровых слоёв отображается встроенная векторно-шейдинговая 3D-модель в палитре «Световой стол».
