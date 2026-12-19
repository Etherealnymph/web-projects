export const samples={
  py:[
    '# 即刻运行 · 斐波那契数列',
    '',
    'def fibonacci(count):',
    '    a, b = 0, 1',
    '    result = []',
    '    for _ in range(count):',
    '        result.append(a)',
    '        a, b = b, a + b',
    '    return result',
    '',
    '',
    'numbers = fibonacci(8)',
    'print("前 8 项", numbers)',
    'print("总和", sum(numbers))',
    ''
  ].join('\n'),
  c:[
    '#include <stdio.h>',
    '',
    'int main(void) {',
    '    int sum = 0;',
    '    for (int i = 1; i <= 10; ++i) {',
    '        sum += i;',
    '    }',
    '    printf("1 到 10 的和 = %d\\n", sum);',
    '    return 0;',
    '}',''
  ].join('\n'),
  cpp:[
    '#include <iostream>',
    '#include <vector>',
    '',
    'int main() {',
    '    std::vector<int> data{3, 6, 9};',
    '    for (int n : data) {',
    '        std::cout << n * n << " ";',
    '    }',
    '    std::cout << std::endl;',
    '}',''
  ].join('\n'),
  html:[
    '<!doctype html>',
    '<html lang="zh-CN">',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>我的网页</title>',
    '<style>',
    '  body { margin: 12%; color: #143450;',
    '    font: 18px/1.65 sans-serif; }',
    '  h1 { color: #165DD4; }',
    '  button { padding: 10px 19px;',
    '    color: white; border: 0;',
    '    background: #165DD4;',
    '    border-radius: 12px; }',
    '</style>',
    '<h1>你好，世界！</h1>',
    '<p>可以返回编辑器修改这段文字。</p>',
    '<button>点我试试</button>',
    '<script>',
    '  const b = document.querySelector("button");',
    '  b.onclick = () => b.textContent = "运行成功";',
    '</script>',
    '</html>',''
  ].join('\n'),
  js:[
    'const data = [2, 4, 6, 8];',
    'const squares = data.map(n => n ** 2);',
    'console.log("平方", squares);',''
  ].join('\n')
};
export const templates={py:'main.py',c:'main.c',cpp:'main.cpp',js:'main.js',html:'index.html',
  doc:'文档.doc',docx:'文档.docx',txt:'笔记.txt',md:'笔记.md',json:'data.json',css:'style.css',xml:'layout.xml',other:'未命名'};

