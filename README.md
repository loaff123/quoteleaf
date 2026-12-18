# Quoteleaf

Three hours of hedge trimming at A$85 an hour comes to A$255. Change the hours to four in [the live demo](https://loaff123.github.io/quoteleaf/) and the whole courtyard quote goes from **A$757.63 to A$846.45**. Now change only the hourly cost. The private estimate moves, and the client price stays put.

I built Quoteleaf to show both sides of a small garden job. The business needs to know what it will earn. The client needs a clear list of services, quantities and prices.

[Try the editor](https://loaff123.github.io/quoteleaf/) · [View the client PDF](examples/garden.pdf) · [Open the sample data](examples/garden.json) · [简体中文](#简体中文)

![The quote editor shows costs and gross profit beside a client preview for the same fictional courtyard job](examples/preview.png)

## Try it with your own figures

1. In **Line items**, enter quantities, selling rates and unit costs in Australian dollars. The example uses a 5% discount and an optional 10% tax rate. Both settings are illustrative.
2. In **Quote details**, edit the business, customer, site and dates. Add exclusions or conditions under **Notes**.
3. Select **Print / PDF** and choose *Save as PDF*. Use A4 and turn off browser headers and footers. On a phone, tap **Client preview** to check the layout.
4. **Save draft** downloads a JSON file with the customer details **and private costs**. Keep it for yourself and use **Open draft** to resume. Share the PDF with the client.

All sample names and prices are fictional. The editor works locally in the browser. It has no account or autosave. Download a draft before closing the tab. The language switch changes the interface and quote labels while preserving the text you entered.

## Check the numbers

The sample totals A$725.00 before adjustments. The discount takes off A$36.25. Applying 10% to A$688.75 yields A$68.875, rounded to A$68.88. Estimated gross profit is A$688.75 less A$397.00 in entered costs, or **A$291.75**. That gives a **42.4%** gross margin. Any overhead left out of unit costs is also left out of the estimate.

Open `index.html` directly from a downloaded copy of this repository, or run the calculator with Node.js 22. No package installation or server is required.

```sh
node cli.js examples/garden.json
node cli.js examples/garden.json --private
node --test
```

The CLI prints JSON with amounts in AUD cents. The second command includes costs, gross profit and the margin ratio. The [calculator](src/quote.js) accepts 1–50 items with up to two decimal places per input. It rounds each extended price and cost to the nearest cent, then rounds the quote discount and tax separately. Half cents round up. A zero net price gives a blank margin (JSON `null`).

## 简体中文

[打开演示](https://loaff123.github.io/quoteleaf/)，把第一行修剪树篱的工时从 3 改成 4，客户报价就从 **757.63 澳元变成 846.45 澳元**。再单独修改单位成本，客户报价保持不变，内部毛利会跟着变化。

我用一份虚构的墨尔本庭院维护订单来演示报价过程。商家能看到成本和毛利，客户拿到的 [PDF 报价单](examples/garden.pdf) 只显示服务内容、数量、价格和约定。

1. 点击右上角的 **中文**。在 **服务明细** 里填写数量、单价和单位成本，按需调整折扣和税率。示例中的 5% 折扣和 10% 税率都可以修改。
2. 在 **报价信息** 里填写商家、客户、服务地址和日期，再到 **备注** 写明报价范围。
3. 选择 **打印 / PDF**，用 A4 纸型另存为 PDF。建议关闭浏览器的页眉和页脚。手机端可点 **客户预览** 检查效果。
4. **保存草稿** 会下载包含客户资料和内部成本的 JSON 文件，请妥善保存。下次用 **打开草稿** 继续编辑。给客户发送 PDF 即可。

示例中折后金额为 688.75 澳元，减去录入的 397 澳元成本，毛利为 **291.75 澳元**，毛利率为 **42.4%**。没有录入的其他开支不会计入估算。

下载整个仓库后，直接打开 `index.html` 即可离线使用。数据在浏览器中处理，关闭页面前请自行保存草稿。切换语言会翻译界面和报价单标签，保留原有服务描述。

上方的命令可用 Node.js 22 运行，无需安装依赖。命令行按澳分输出金额，加上 `--private` 可查看成本、毛利和毛利率。每份报价支持 1 至 50 个项目，输入最多两位小数。各行金额与成本、整单折扣和税额分别四舍五入到分。折后金额为零时，毛利率留空。
