# 星湾岛和雾铃岛建筑

[首批原画](concept.png) · [街区原画](town.png) · [游戏图鉴](catalog.png) · [Blender 场景](Starbay.blend)

星湾岛的 47 项沿用原有占地、通路、升级和存档。市政厅、面包房、咖啡馆使用独立网格。其余采用原模型与 Blender 配件组合，重复部件按网格实例化。图鉴、选址和街区通过 city-view.js 共用模型。道路在连通的三岔口和十字路口显示罗盘。主岛七处入口共用花箱和按地点选择的立体标记。

| 模型 | 宽 × 深 × 高（格） | 三角面 | 运行时细节 |
|---|---|---:|---|
| hall | 0.974 × 0.898 × 1.118 | 3,780 | 钟表按游戏时间走动 |
| baker | 0.932 × 0.846 × 0.972 | 6,376 | 烟雾对齐右侧烟囱，升级增加金色饰钉 |
| cafe | 0.940 × 0.940 × 1.044 | 6,124 | 杯顶蒸汽独立运动，保留临水露台 |

district.glb 含 30 组可复用配件。生产区用锯片、晶簇、麦穗与羊头谷仓区分用途。商铺使用贝壳、药瓶和线轴。学校、图书馆与学院对应翻开的书、书脊和星仪。游乐设施和地标沿用已有主体、运动部件及施工阶段，增加入口照明与不同徽饰。模型包不可用时回退到原有程序模型。

## 复现

以下命令会重建同名文件。单独修改工程后请备份。脚本按 Blender 5.3.1 编写，原点位于地块中心，正面朝 −Y。静态工程不含游戏驱动的钟针和蒸汽。模型使用 Paint 顶点色，导出后由 tools/pack-models.mjs 压缩。

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --python-exit-code 1 -P art/starbay/architecture/build.py
/Applications/Blender.app/Contents/MacOS/Blender -b --python-exit-code 1 -P art/starbay/architecture/district.py
node art/starbay/architecture/check.mjs
npm run build
node tools/test-architecture.cjs
npm run test:models
npm run test:city-museum
```

浏览器测试需要 Playwright 和 Chrome。图鉴测试写入 work/catalog.png。性能验证仍需在目标手机上实测密集场景和长时内存占用。
