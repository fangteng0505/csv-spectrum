# CSV Spectrum · CSV 信号频谱分析

**[在线使用 / Open in browser](https://fangteng0505.github.io/csv-spectrum/)** · 无需安装，计算在本机浏览器完成。

[![Tests](https://github.com/fangteng0505/csv-spectrum/actions/workflows/check.yml/badge.svg)](https://github.com/fangteng0505/csv-spectrum/actions/workflows/check.yml) · [下载离线版 / Download HTML](https://github.com/fangteng0505/csv-spectrum/releases/latest/download/csv-spectrum.html) · [MIT](LICENSE)

Inspect a real-valued signal locally. Paste numeric delimited data or load a UTF-8 file. Choose a signal column, derive sample rate from timestamps or enter it manually, then export all FFT bins.

## 快速开始

从采样记录中找出主频，检查时域波形与单边幅度谱。 点击上方在线入口，或下载 HTML 文件，用现代浏览器直接打开。也可以下载本仓库并双击 `index.html`。无需安装依赖或启动服务器。数据与计算都留在浏览器中。

内置的 [双频示例](example.csv) 使用 1024 Hz 采样率，含 1.6 直流分量、50 Hz 正弦和 120 Hz 余弦。默认设置应显示幅度 0.8 与 0.25。对于 ms,raw,mv 格式的串口记录，分析毫伏列时把信号列改为 3、时间列设为 1、时间单位选 ms。只有单列数据时使用信号列 1、时间列 0，按实际情况取消表头。

限制为 4 MiB 和 8–65536 个样本。支持 UTF-8、逗号、制表符或分号，不能在引号内嵌入分隔符或换行。导出包含所有频点，长序列仅在绘图时抽取分块极值。

参考 [MathWorks 单边 FFT 幅度归一化示例](https://www.mathworks.com/help/matlab/ref/fft.html)。

## 计算说明

时间列步长相对平均值的偏差不得超过 1%。无时间列时请填写实际采样率。仅支持一行一条记录、点号小数和不含分隔符的字段。
数据补零到最近的更大或相等的 2 次幂。FFT 幅度除以原窗系数之和，直流和奈奎斯特频点以外再乘 2。纵轴与输入信号同单位，表示峰值幅度。补零只细化频率网格。
列出最多 8 个非直流局部峰，过滤相对最大幅度低于百万分之一的分量及浮点噪声。离散频点可能存在幅度偏差，旁瓣也可能成为局部峰。导出包含全部频点。

## Development

Use the [live app](https://fangteng0505.github.io/csv-spectrum/) or open `index.html` in a modern browser. The interface is in Simplified Chinese. There are no build steps, CDNs or runtime dependencies. Use Node.js 22+ for tests.

```sh
node --test test.mjs
```

Tests exercise the same inline JavaScript as the standalone file. For a reproducible issue, include browser version, input parameters and expected vs. observed results. Use synthetic data in public reports.
