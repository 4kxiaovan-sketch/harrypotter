# 星湾岛游乐设施

[Attractions.blend](Attractions.blend) 包含月灯魔杖小径、星帆观景飞艇和云轨扫帚训练场。[ThrillRides.blend](ThrillRides.blend) 包含星潮摩天轮和潮汐过山车。两份文件共用顶点颜色材质，使用各自的预览相机。

一格等于一个建模单位。正面朝 Blender 的 −Y，导出后对应游戏的 +Z。根节点落在入口旁第一格中心，横向占地向 +X 延伸，纵向向 Blender 的 +Y 延伸。保留入口、地面和根节点坐标，游戏可以按四个方向旋转设施。

摩天轮的 `FerrisWheel` 和 `FerrisCabin` 使用独立网格，旋转和始终朝上的吊舱由游戏驱动。如果调整轮轴或半径，需要同步更新城市视图和乘坐镜头。潮汐过山车的轨道根据 `city-rules.js` 中 `coasterTrack` 的曲线生成。修改路径时同时更新 Blender 双轨、乘坐视角和三个举手节点。加减速时序由 `coasterProgress` 控制。

保存 Blender 文件后，在项目根目录运行相应的导出命令。

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b art/starbay/Attractions.blend --python-exit-code 1 -P art/starbay/export.py
/Applications/Blender.app/Contents/MacOS/Blender -b art/starbay/ThrillRides.blend --python-exit-code 1 -P art/starbay/export.py
npm run build
```
