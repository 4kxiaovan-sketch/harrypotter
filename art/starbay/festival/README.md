# 星湾乐园与世界景观

[概念原画](concept.png) · [游戏图鉴实拍](gallery.png) · [可编辑 Blender 零件](Festival.blend)

按图鉴从左到右排列。地标套件使用原建筑局部坐标，仅在竣工时显示。游戏按原有占地和旋转方向组合 19 个静态或可动网格。源工程中各网格分开陈列，导出先回到各自的安装原点。

| 项目 | 更新 |
| --- | --- |
| 月灯魔杖小径 | 月牙门、吊星、蘑菇灯、花树 |
| 星帆观景飞艇 | 重新制作艇身、吊舱、缆索、登艇梯和灯塔 |
| 云轨扫帚训练场 | 金色羽翼环、云台和飞行扫帚 |
| 星潮摩天轮 | 太阳轮芯和外圈饰灯跟随原有轮轴转动 |
| 潮汐过山车 | 浪花、海蓝底座、沿原曲线倾斜转向的三节车厢 |
| 星落跳楼机 | 新塔架、星冠和四人升降座椅 |
| 月鹿旋转木马 | 条纹顶篷、金边转盘和六只随立杆起伏的月鹿 |
| 倾斜星塔 | 随塔身倾斜的钟亭、拱廊金边与柏树 |
| 皇家时钟塔 | 立面金饰、塔尖及四面表盘，保留原有走时 |
| 星辉凯旋门 | 双面月桂叶浮雕、星纹挂旗与花箱 |
| 星光铁塔 | 三层金边、塔顶星灯与双喷泉 |
| 祈星神殿 | 屋面金肋、檐口金珠和四角花树 |

在项目根目录复现。脚本会重新生成同名 GLB 和 blend，手工调整请另存。没有使用外部纹理。运行时动画由 city-view.js 驱动，乘坐时从 city-play.js 获取位置和进度。浏览器测试需要 Playwright 与 Chrome。

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --python-exit-code 1 -P art/starbay/festival/build.py
npm run build
node tools/test-festival.cjs
npm run test:city-attractions
npm run test:city-life
npm run test:city-wonders
```
