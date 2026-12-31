# 星湾岛游乐设施

[Attractions.blend](Attractions.blend) 包含月灯魔杖小径、星帆观景飞艇和云轨扫帚训练场。[ThrillRides-v2.blend](ThrillRides-v2.blend) 包含更新后的星潮摩天轮和潮汐过山车。旧版 ThrillRides.blend 仅供对照。两份文件均使用顶点颜色材质。

一格等于一个建模单位。正面朝 Blender 的 −Y，导出后对应游戏的 +Z。根节点落在入口旁第一格中心，横向占地向 +X 延伸，纵向向 Blender 的 +Y 延伸。保留入口、地面和根节点坐标，游戏可以按四个方向旋转设施。

摩天轮由固定支架、双轮圈 FerrisWheel、五色吊舱 FerrisCabin0 至 FerrisCabin4 和独立太阳轮芯组成。10 个吊舱的原点均为悬挂轴，转动时只更新位置。轮轴、半径、数量由 city-rules.js 中的 ferrisAxis 统一定义。

过山车沿 coasterFrame 给出的局部坐标生成双轨、横枕和支架。coasterTrain 按连接杆高度的弧长定位三节车厢。调整路径后重新导出轨道并检查通行间隙。车厢与太阳轮芯来自 festival/build.py。乘坐时间及三个互动节点由 coasterTimes 和 coasterCues 控制。

在项目根目录运行下列命令重建两项设施。会覆盖同名模型和工程。先备份手工修改。Blender 预览中两项设施并排摆放，游戏内按各地块独立定位。

```sh
mkdir -p work
node art/starbay/ride-frames.cjs > work/frames.json
/Applications/Blender.app/Contents/MacOS/Blender -b --python-exit-code 1 -P art/starbay/rides.py -- work/frames.json
/Applications/Blender.app/Contents/MacOS/Blender -b --python-exit-code 1 -P art/starbay/festival/build.py
node tools/test-ride-geometry.cjs
npm run build
```

若只调整月灯小径、飞艇和扫帚训练场，使用原工程及导出脚本。

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b art/starbay/Attractions.blend --python-exit-code 1 -P art/starbay/export.py
npm run build
```
