import { load } from "cheerio";
import { Route } from "@/types";
import playwright from "@/utils/playwright";

export const route: Route = {
    path: "/aogirihighschool/news",
    categories: ["new-media"],
    example: "/vhscity/aogirihighschool/news",
    parameters: {},
    features: {
        requireConfig: false,
        requirePuppeteer: true,
        antiSpider: false,
        supportBT: false,
        supportPodcast: false,
        supportScihub: false,
    },
    name: "あおぎり高校 ニュース",
    maintainers: ["ringoy"],
    handler: async () => {
        const targetUrl = "https://vhs-city.com/aogirihighschool/news";

        // 1. 一覧ページだけを開く（これなら速い＆絶対落ちない）
        const browser = await playwright();
        const page = await browser.newPage();

        await page.goto(targetUrl, { waitUntil: "networkidle" });
        const listHtml = await page.content();
        await browser.close(); // 用が済んだらすぐ閉じる

        const $ = load(listHtml);

        // 2. 一覧からデータを抜き出す
        const items = $("li.c-list__li")
            .toArray()
            .map((el) => {
                const $item = $(el);
                const a = $item.find("a").first();

                const rawLink = a.attr("href");
                const fullLink = rawLink
                    ? new URL(rawLink, targetUrl).href
                    : targetUrl;

                // サムネイル画像・日付・タイトル
                const imgSrc = $item.find(".c-list__liImg img").attr("src");
                const date = $item.find(".c-list__liDate").text().trim();
                const title = $item.find(".c-list__liTitle").text().trim();
                const label = $item.find(".c-list__liLabel").text().trim(); // 「販売商品」などのカテゴリ

                // サムネイル画像を説明欄（description）にセット
                const description = imgSrc
                    ? `<p><img src="${imgSrc}"></p>${label ? `<p>【カテゴリ】${label}</p>` : ""}`
                    : "";

                return {
                    title: label ? `[${label}] ${title}` : title,
                    link: fullLink,
                    pubDate: date ? new Date(date) : undefined,
                    description: description,
                };
            });

        return {
            title: "あおぎり高校 ニュース",
            link: targetUrl,
            item: items,
        };
    },
};
