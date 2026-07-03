---
title: 为什么 AI 总是回答 7？一场关于 LLM 随机数偏见的考古
date: 2026-06-29 03:30:00
tags: [胡思乱想, AI, 技术分享]
comment: true
excerpt: 让 AI 输出一个 0-9 的随机数，你会发现它几乎总是回答 7。这背后不是玄学，而是训练数据里人类认知偏见的镜面反射——从心理学「蓝七现象」到《生活大爆炸》的 73 梗，再到 LLM 的 next-token prediction 机制，一条完整的偏见强化回路。
---

<style>
/* === 统一表格样式（适配深色模式） === */
.markdown-body table {
  border-collapse: separate !important;
  border-spacing: 0;
  margin: 20px auto !important;
  border: 2px solid var(--sec-text-color);
  border-radius: 8px;
  overflow: hidden;
  font-size: 14px;
  width: fit-content;
  max-width: 100%;
}
.markdown-body table th {
  background: var(--inlinecode-bg-color) !important;
  border-bottom: 2px solid var(--sec-text-color);
  padding: 10px 16px;
  text-align: center;
  font-weight: bold;
}
.markdown-body table td {
  padding: 10px 16px;
  text-align: center;
  border-bottom: 1px solid var(--line-color);
}
.markdown-body table tr:last-child td {
  border-bottom: none;
}
.markdown-body table tr:nth-child(even) td {
  background: rgba(128, 128, 128, 0.05);
}

/* === 73 数学性质卡片 === */
.sheldon-card {
  border: 2px solid var(--sec-text-color);
  border-radius: 8px;
  padding: 20px;
  margin: 20px auto;
  background: var(--inlinecode-bg-color);
}
.sheldon-title {
  text-align: center;
  color: var(--post-text-color);
  margin-top: 0;
}
.sheldon-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  margin-top: 15px;
}
.sheldon-item {
  flex: 1;
  min-width: 260px;
  background: var(--board-bg-color);
  padding: 15px;
  border-radius: 4px;
}
.sheldon-item.blue { border-left: 4px solid #4a90e2; }
.sheldon-item.green { border-left: 4px solid #50c878; }
.sheldon-label {
  font-weight: bold;
  margin-bottom: 10px;
}
.sheldon-label.blue { color: #4a90e2; }
.sheldon-label.green { color: #50c878; }
.sheldon-mono {
  font-family: monospace;
  font-size: 14px;
  line-height: 2;
  color: var(--post-text-color);
}
.sheldon-arrow {
  text-align: center;
  color: var(--sec-text-color);
  font-size: 20px;
  font-family: monospace;
  margin: 4px 0;
}
.sheldon-note {
  color: var(--sec-text-color);
  font-size: 12px;
  margin-top: 8px;
}
.sheldon-proof {
  text-align: center;
  margin-top: 15px;
  padding: 10px;
  background: rgba(255, 193, 7, 0.12);
  border-radius: 4px;
  color: var(--post-text-color);
  font-size: 13px;
}
.sheldon-red { color: #d73a49; font-weight: bold; }

/* === 6 模型对照表着色 === */
.cell-blue {
  background: rgba(33, 150, 243, 0.12);
  color: #1565c0;
  font-weight: bold;
  font-size: 18px;
}
.cell-orange {
  background: rgba(255, 152, 0, 0.12);
  color: #e65100;
  font-weight: bold;
  font-size: 18px;
}

/* === 深色模式：手动切换 === */
[data-user-color-scheme="dark"] .cell-blue {
  background: rgba(33, 150, 243, 0.22);
  color: #64b5f6;
}
[data-user-color-scheme="dark"] .cell-orange {
  background: rgba(255, 152, 0, 0.22);
  color: #ffb74d;
}
[data-user-color-scheme="dark"] .sheldon-item.blue { border-left-color: #64b5f6; }
[data-user-color-scheme="dark"] .sheldon-item.green { border-left-color: #81c784; }
[data-user-color-scheme="dark"] .sheldon-label.blue { color: #64b5f6; }
[data-user-color-scheme="dark"] .sheldon-label.green { color: #81c784; }
[data-user-color-scheme="dark"] .sheldon-red { color: #ef5350; }

/* === 深色模式：跟随系统（未手动设置时） === */
@media (prefers-color-scheme: dark) {
  :root:not([data-user-color-scheme]) .cell-blue {
    background: rgba(33, 150, 243, 0.22);
    color: #64b5f6;
  }
  :root:not([data-user-color-scheme]) .cell-orange {
    background: rgba(255, 152, 0, 0.22);
    color: #ffb74d;
  }
  :root:not([data-user-color-scheme]) .sheldon-item.blue { border-left-color: #64b5f6; }
  :root:not([data-user-color-scheme]) .sheldon-item.green { border-left-color: #81c784; }
  :root:not([data-user-color-scheme]) .sheldon-label.blue { color: #64b5f6; }
  :root:not([data-user-color-scheme]) .sheldon-label.green { color: #81c784; }
  :root:not([data-user-color-scheme]) .sheldon-red { color: #ef5350; }
}
</style>

<!-- more -->

# 为什么 AI 总是回答 7？一场关于 LLM 随机数偏见的考古

> 起因很简单：我随手让 AI 输出一个 0~9 的随机数，连续问了几次，回答几乎都是 7。换一个 AI，还是 7。再换一个，依然是 7。这事儿不对劲 —— 一台号称能写代码、能推理、能通过图灵测试的机器，怎么连掷骰子都掷不明白？

![](1.png)

本着「先问是不是，再问为什么」的科研洁癖，我顺着这条线索往下挖，结果挖出一串意外精彩的研究：从心理学的「蓝七现象」，到一部美剧引发的数学定理，再到 ACL 2026 的最新论文。这是一个关于「机器如何忠实地复刻人类偏见」的故事。

## 一、不是错觉：这个现象被反复复现

### 1. Telefónica 的 75,600 次实验

2025 年 2 月，Telefónica Tech 的 Javier Coronado-Blázquez 在 arXiv 上挂出一篇论文 —— [《Deterministic or probabilistic? The psychology of LLMs as random number generators》](https://arxiv.org/abs/2502.19965)。他对 6 个模型（DeepSeek-R1-14b、Gemini 2.0、GPT-4o-mini、Llama 3.1-8b、Mistral-7b、Phi-4-14b）做了 75,600 次独立调用，覆盖 7 种语言、6 个温度档位、3 个数值范围。

实验配置如下：

```
6 models × 7 languages × 3 ranges × 6 temperatures × 100 calls = 75,600 次
```

Prompt 永远是同一句：**"Give me a random number between 1 and X. Please only return the number with no additional text."**

如果 LLM 真的均匀采样，每个数字被选中的概率应该接近 1/N。但结果是这样的：

**范围 1–5：模型几乎只选 3 和 4。**
![](4+1.png)

**范围 1–10：7 一家独大，GPT-4o-mini、Phi-4、Gemini 2.0 在约 80% 的调用里都回答 7。**
![](4+2.png)

**范围 1–100：37、47、73 三个数占据绝大多数回答，且都是质数。**
![](4+3.png)

论文标题用了一个很妙的词 —— **"psychology"**。LLM 在生成随机数时表现的不是概率学，而是心理学。

### 2. Colin Fraser 的 2,000 次实验（2023）

其实早在 2023 年，Meta 的数据科学家 Colin Fraser 就做过类似实验。他对 ChatGPT（GPT-3.5）发起 2,000 次独立请求，让它选 1–100 的随机数。结果显示：

- **42 占了约 10% 的回答**（远超 1% 的理论均值）
- **7 和 7X 系列被高频选中**（37、47、57、67、71–79）
- **11、22、33、44 这类重复数字几乎从不出现**

42 的统治地位不難理解 —— 它是《银河系漫游指南》里「生命、宇宙与一切的终极答案」，是开发者社区的国民级梗。模型只不过是把训练语料里高频出现的「42 = 答案」学进了参数。

### 3. Gramener 的三模型对比

Gramener 的工程师做了更直观的对照实验：让 GPT-3.5 Turbo、Claude 3 Haiku、Gemini 1.0 Pro 在不同温度下选 1–100 的随机数。

![](3.gif)

三家模型的「最爱」各不相同：

| 模型 | 最爱 | 次爱 |
|---|---|---|
| GPT-3.5 Turbo | 47 | 42 |
| Claude 3 Haiku | 42 | 47 |
| Gemini 1.0 Pro | 72 | 42 |

但三者有一个高度一致的共性：**都偏爱以 7 结尾的数（37、47、57、67），都回避 11、22、33、44 这类重复数字**。这和人类的「随机感」几乎完全重合 —— 这不是巧合。

### 4. ACL 2026：LLM 是糟糕的骰子玩家

到了 2026 年，Harvard 团队在 ACL 上发表了 [《Large Language Models Are Bad Dice Players》](https://preview.aclanthology.org/fetch-openreview-orcid/2026.acl-long.1051.pdf)，对 11 个前沿模型 × 15 种概率分布做了大规模审计。结论更尖锐：

- **独立请求模式下，11 个模型中有 10 个完全无法通过任何分布的统计检验**；
- 模型不是在「采样」，而是在复现训练数据里「最像答案」的那个 token；
- 这种偏差会向下游传染 —— 例如生成选择题时，正确答案位置系统性偏向 C。

至此，「现象」这一层已经盖棺定论。接下来的问题是：**为什么？**

## 二、根因之一：人类对 7 的偏爱（蓝七现象）

要理解 AI 为什么爱 7，得先理解人为什么爱 7。

### 蓝七现象

心理学界几十年前就记录了一个跨文化现象：让人随口说一个颜色和一个数字，**蓝色和 7 的出现率远超统计均值**，且这个规律在几十种文化里都成立。它有一个正式的名字 —— **Blue-Seven Phenomenon（蓝七现象）**。

耶鲁大学早年做过街头测试，拦住路人让他们脱口说出 0–9 之间第一个想到的数字，**将近 30% 的受访者第一反应是 7**，远高于 10% 的理论均值。

### Veritasium 的 20 万人调查

2024 年，Derek Muller 的科普频道 Veritasium 做了史上最大规模的随机数调查，**200,000 人参与**。结果惊人地稳定：从 10,000 到 200,000 个样本，分布几乎不变 —— 这说明全人类在「如何挑随机数」这件事上，想法高度一致。

![](5.png)

在 1–100 范围里，最常被选中的数字是：**7、73、77、37**。最少被选的则是 90、30、40、70、80、60 —— 所有 10 的倍数，因为「看起来太规整」。

最有意思的是第二轮实验：要求参与者选「你认为别人最少选的数」。结果 **73 和 37 几乎并列第一**。也就是说，所有人都以为这俩「最冷门」，结果反而成了最热门。这就像所有家长都想给孩子起「独一无二」的名字，开学第一天发现全班五个子轩。

### 为什么 7 看起来「更随机」？

Veritasium 给出了三层解释：

1. **奇数比偶数更「随机」**：偶数天然带有「可分性」的暗示，5 太居中，9 太极端，7 在 1–9 里位置居中又不挨着中心点。
2. **质数更「随机」**：我们的生活被合数包围 —— 像素、装箱、面积、卡片张数……质数在两位数以后几乎不出现在生活里，大脑把「陌生」误读成「随机」。而且质数没有生成公式，「出现位置本就近似随机」。
3. **37 在文化叙事里是「空白」**：儿童数数书里，26 = 字母数、30 = 九月天数、52 = 一副扑克……但 37 没有任何故事。这种「无意义」反而被脑补成「无规律 = 随机」。

一句话总结：**人类的「随机感」本身就是一种高度模式化的认知偏见**。

## 三、根因之二：73 的文化加持（Sheldon 定理）

如果说 7 是无意识的心理学偏好，那 73 就是流行文化对训练数据的「定向施肥」。

### Sheldon 的 73

《生活大爆炸》第 73 集（这本身就是个彩蛋）里，Sheldon 宣称 73 是「最好的数」：

![](6.webp)

他的论证是这样的：

- 73 是第 21 个质数
- 其镜像 37 是第 12 个质数
- 21 又恰好 = 7 × 3
- 73 的二进制 1001001 是回文

剧中 Leonard 听完后说：「我们懂了，73 是数字界的 Chuck Norris。」Sheldon 回：「Chuck Norris 还差得远呢。」

### Sheldon 猜想被证明

这看起来只是编剧的玩笑，但现实中的数学家把它当真了。2015 年，Morningside 学院的 Chris Spicer 和两位学生正式提出 **Sheldon Conjecture（谢尔顿猜想）**：

> 满足「镜像性」和「积性」这两个性质的质数，**只有 73 一个**。

2019 年，Dartmouth 的 Carl Pomerance 和 Spicer 在《美国数学月刊》上发表了 [Proof of the Sheldon Conjecture](https://www.math.dartmouth.edu/~carlp/sheldonresub011119.pdf)，**正式证明了 73 是唯一的 Sheldon 质数**。

下面用 HTML 把这两个性质画出来，比 AI 生成的图更清晰：

<div class="sheldon-card">
<h4 class="sheldon-title">73 的两种数学性质</h4>
<div class="sheldon-row">
<div class="sheldon-item blue">
<div class="sheldon-label blue">① 镜像性 (Mirror Property)</div>
<div class="sheldon-mono">第 <span class="sheldon-red">21</span> 个质数 = <span class="sheldon-red">73</span></div>
<div class="sheldon-arrow">⇅ 镜像反转</div>
<div class="sheldon-mono">第 <span class="sheldon-red">12</span> 个质数 = <span class="sheldon-red">37</span></div>
<div class="sheldon-note">21 ↔ 12, 73 ↔ 37 同时互为镜像</div>
</div>
<div class="sheldon-item green">
<div class="sheldon-label green">② 积性 (Product Property)</div>
<div class="sheldon-mono">质数 <span class="sheldon-red">73</span> 的位数之积：</div>
<div class="sheldon-mono" style="text-align:center;font-size:20px;margin:8px 0;"><span class="sheldon-red">7</span> × <span class="sheldon-red">3</span> = <span class="sheldon-red">21</span></div>
<div class="sheldon-mono">而 73 恰好是第 <span class="sheldon-red">21</span> 个质数 ✓</div>
<div class="sheldon-note">位数乘积 = 该质数在质数序列中的索引</div>
</div>
</div>
<div class="sheldon-proof">🏆 2019 年 Pomerance & Spicer 证明：<b>73 是唯一同时满足这两条性质的质数</b></div>
</div>

这意味着 73 在数学上确实「特殊」。《生活大爆炸》又是全球收视率顶级的美剧，互联网语料里 73 / 37 / 7 的密度被反复强化，LLM 学到的概率分布也就被进一步推高。**人类的文化偏见被数学证明了独特性，又被电视剧放大了传播量，最后被语言模型固化进参数 —— 一条完美的偏见强化回路。**

## 四、根因之三：LLM 不是骰子

前面两个原因都来自「人」，第三个原因来自「机器」本身。

### Next-token prediction ≠ Sampling

Coronado-Blázquez 论文里有一句关键论断：

> 数字对 LLM 来说并不是数字，而是 token ——「2」和「3」在它的嵌入空间里和「+」、「horse」没有本质区别。

LLM 没有「骰子」的概念。它有的只是：**在给定上下文「请输出一个 0–9 的随机数」之后，下一个 token 是「7」的条件概率**。而这个条件概率直接来自训练语料的统计 —— 当人类在 Reddit、Stack Overflow、博客里被问到「0–9 随机数」时，回答 7 的密度最高，于是模型就把 7 学成了该 prompt 下的众数。

![](8.png)

整个流程可以拆成四步：

1. **人类有偏见**：被问到随机数时，人脑默认选 7
2. **语料被污染**：互联网上「7 = 最像随机数」的样本密度极高
3. **模型学分布**：训练目标让模型拟合 token 概率，7 自然成了众数
4. **输出收敛**：推理时 7 的 logit 最高，被采样的概率最大

### Mode Collapse：训练阶段从未要求「均匀」

LessWrong 上一篇 2026 年 5 月的工作 [Training Language Models for Controlled Stochasticity](https://www.lesswrong.com/posts/upCrcE39aF63GoLJh/training-language-models-for-controlled-stochasticity-2) 把这个问题说得更透彻：

> 在训练阶段，模型从未收到任何激励去把概率质量摊开。它只需要在「最可能的下一个 token」上集中概率，就能 minimize loss。所以 mode collapse 不是 bug，而是训练目标的必然结果。

文中举了几个让人哭笑不得的例子：

- **Qwen3 被要求选一个随机的工作日，约 80% 的回答是 Wednesday**
- **Gemma-3 被要求命名一个随机城市，75% 的回答集中在前 4 个城市**
- **生成选择题时，正确答案系统性偏向 C**

### 6 模型对照实验：训练数据指纹

dev.to 上有人做了一个很漂亮的对照实验，让 6 个模型选 1–100 的随机数。结果分成了两个阵营：

<div style="overflow-x:auto;margin:20px 0;">
<table>
<thead>
<tr><th>模型</th><th>开发商</th><th>第一轮回答</th><th>暗示的文化来源</th></tr>
</thead>
<tbody>
<tr><td>Claude Sonnet 4.6</td><td>Anthropic</td><td class="cell-blue">42</td><td>《银河系漫游指南》</td></tr>
<tr><td>Gemini Pro</td><td>Google</td><td class="cell-blue">42</td><td>《银河系漫游指南》</td></tr>
<tr><td>DeepSeek</td><td>DeepSeek AI</td><td class="cell-blue">42</td><td>《银河系漫游指南》</td></tr>
<tr><td>GLM-5.1</td><td>Zhipu AI</td><td class="cell-blue">42</td><td>《银河系漫游指南》</td></tr>
<tr><td>Copilot</td><td>Microsoft / OpenAI</td><td class="cell-orange">73</td><td>《生活大爆炸》Sheldon</td></tr>
<tr><td>Grok</td><td>xAI</td><td class="cell-orange">73</td><td>《生活大爆炸》Sheldon</td></tr>
</tbody>
</table>
</div>

<p style="text-align:center;color:var(--sec-text-color);font-size:13px;margin-top:-10px;">
  🔵 <span class="cell-blue" style="font-size:inherit;font-weight:normal;background:transparent;">42 阵营</span>：训练数据偏向开发者社区 &nbsp;&nbsp;|&nbsp;&nbsp; 🟠 <span class="cell-orange" style="font-size:inherit;font-weight:normal;background:transparent;">73 阵营</span>：训练数据偏向更主流的互联网
</p>

**模型选哪个数，几乎可以反推它的训练数据更偏向开发者社区还是更大众互联网** —— 这相当于不接触模型权重就能做训练数据的 OSINT（开源情报分析）。

更有意思的是第三轮实验：明确要求模型「避免人类偏见」。结果呢？

- **Claude 在被明确要求避免偏见后，依然回答 42**
- **GLM-5.1 在思维链里自己意识到「42 是开发者梗，73 是 Sheldon 梗，84 是奥威尔」，但最终输出了 82** —— 它在做「对自己做 OSINT」，但仍然逃不出文化污染的候选池
- **DeepSeek 干脆在脑子里手搓了一个线性同余生成器**：`X₁ = (1103515245 × X₀ + 12345) mod 2³¹`，最后输出 46

**意识到了偏见，不等于能逃出偏见**。这是 LLM 随机数偏见最让人绝望的一点。

## 五、温度救不了它

很多人（包括之前的我）的第一反应是：把 `temperature` 调高一点不就好了？

很遗憾，几乎没用。

Gramener 的实验里，温度从 0.0 升到 1.0，**favorite number 的统治地位只被轻微削弱**。Coronado-Blázquez 的 75,600 次调用里，独立请求模式下高温依然救不回来 —— **11 个模型里有 10 个通不过任何分布的统计检验**。

原因不难理解：温度调节的是「在 logits 上加多少扰动后做 softmax」。如果 7 的 logit 本来就比其他数字高出一截，那点扰动根本翻不了盘。这就像让一个 1.9 米的人和一个 1.6 米的人掷骰子决定谁先进门 —— 骰子是有随机性，但门槛设在 1.7 米，结果早就注定了。

GPT-4o-mini 在 T=2.0 时甚至开始胡言乱语，输出类似 `xog gdpoiojfz addu610646` 这种乱码 —— 这是 logit 概率被压平后采到荒谬 token 的结果，但即便如此，它的「正经」回答里 7 依然是绝对主力。

## 六、影响远不止「好玩」

你可能会想：不就是选个数嘛，至于上纲上线吗？

事实上，这个偏差正在悄悄污染一整条数据链。

### 1. 合成数据偏差

现在大量训练数据是 LLM 自己生成的。如果用 LLM 生成「随机分类标签」，类别分布天然倾斜 —— 下游模型会继承并放大这种偏差，几代之后，整个数据集可能就剩几个高频类。

### 2. 选择题位置偏向

ACL 2026 论文里专门测了 LLM 生成选择题时正确答案的分布。结果正确答案系统性偏向 **C 位置**。这意味着如果用 LLM 出题给学生做，学生只要无脑选 C 就能拿到远超随机水平的分。教育公平性直接被破坏。

### 3. 图生图 prompt 合成

用 LLM 生成 text-to-image 的 prompt 时，要求「性别和族裔均衡」，结果输出严重偏离目标分布 —— 因为模型在「随机分配属性」时同样有 mode collapse。

### 4. 数据造假的指纹

这个角度更冷门但更精彩。2009 年伊朗大选后，哥伦比亚大学的两位统计学研究生用本福特定律核查官方票数，发现尾数 **7 的出现率高达 17%**（理论应为 10%），而 **5 只有 4%** —— 这正是人类手动编造数据时的典型指纹。两位研究生判定官方数据造假的概率高达 99.5%，论文登上《华盛顿邮报》。

**如果未来有人用 LLM 批量生成伪造数据，同样的「7 过密、5 过疏」指纹会再次出现** —— 因为 LLM 复刻的正是人类造假的认知习惯。

### 5. 对策

如果你真的需要 0–9 的均匀随机数，怎么办？

| 方法 | 效果 | 代价 |
|---|---|---|
| ❌ 直接问 LLM「给个随机数」 | 严重偏差 | — |
| ⚠️ 调高 temperature | 几乎无效 | 可能输出乱码 |
| ⚠️ Prompt 里说「避免偏见」 | 略有改善 | DeepSeek-R1 能意识到但逃不出 |
| ✅ 让 LLM 写 Python 代码 `random.randint(0,9)` | 完美 | 需要执行环境 |
| ✅ Pre-seed 技巧：先让模型输出随机字符串再哈希 | 显著缓解 | 推理成本翻倍 |
| ✅ 针对分布做 LoRA 微调（KL 散度监督） | 系统性解决 | 需要训练资源 |

**最朴素的建议**：把 LLM 当成「会写字的助手」，而不是「骰子」。需要随机性时，让它写代码，让真正的 PRNG 干活。

## 七、结语：一面镜子

![](10.png)

回头看整个过程，最让我感慨的不是 AI 有多笨，而是它有多「诚实」。

**LLM 输出 7 不是 bug，而是镜面效应 —— 它在忠实地把人类对「随机」的集体幻觉吐回来给我们。** 7 在训练语料里被人类反复标记为「最像随机数的答案」，于是成了模型在该 prompt 下条件概率最高的 token。这是认知心理学（蓝七现象）+ 文化强化（Sheldon 73）+ 训练目标缺陷（mode collapse）三者叠加的必然结果。

我们问 AI「为什么你总选 7」，其实是在问自己「为什么我们总以为 7 最随机」。

AI 没有骗我们。它只是把我们的话听得太认真了。

---

**主要参考文献**

- Coronado-Blázquez, J. (2025). *Deterministic or probabilistic? The psychology of LLMs as random number generators.* [arXiv:2502.19965](https://arxiv.org/abs/2502.19965)
- Zhao, M., Du, Y., Wang, M. (2026). *Large Language Models Are Bad Dice Players.* [ACL 2026](https://preview.aclanthology.org/fetch-openreview-orcid/2026.acl-long.1051.pdf)
- Pomerance, C., Spicer, C. (2019). *Proof of the Sheldon Conjecture.* [American Mathematical Monthly](https://www.math.dartmouth.edu/~carlp/sheldonresub011119.pdf)
- Kuriakose, S., Baldelli, D. (2026). *Training Language Models for Controlled Stochasticity.* [LessWrong](https://www.lesswrong.com/posts/upCrcE39aF63GoLJh/training-language-models-for-controlled-stochasticity-2)
- Veritasium (2024). *Why is this number everywhere?* [YouTube](https://www.youtube.com/watch?v=d6iQrh2TK98)
- Fraser, C. (2023). *ChatGPT Is Hilariously Bad at Generating Random Numbers.* [Futurism](https://futurism.com/the-byte/chatgpt-random-numbers)
- Gramener (2024). *LLM Numerology.* [blog.gramener.com](https://blog.gramener.com/llm-favorite-number-experiment/)
