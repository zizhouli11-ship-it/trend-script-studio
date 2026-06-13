import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // 磁性杂志 Editorial 设计系统
        paper: '#f6f3ec', // 暖纸底
        ink: '#1c1a17', // 主墨
        soft: '#544e44', // 次要文字（加深，提升可读性）
        faint: '#857d70', // 更弱的标注/占位
        line: '#dcd6c9', // 发丝分隔线
        accent: '#b8362b', // 朱砂红（唯一强调色）
        'accent-deep': '#9c2d24',
        gold: '#a8842c', // 热度/点缀金
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', 'Songti SC', 'serif'],
        display: ['Newsreader', '"Noto Serif SC"', 'serif'], // 序号 / 拉丁 / 斜体编辑体
      },
    },
  },
  plugins: [],
};
export default config;
