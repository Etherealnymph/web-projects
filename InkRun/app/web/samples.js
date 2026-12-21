import postcard from './postcard.html';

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
  java:[
    'import java.util.Scanner;',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Scanner in = new Scanner(System.in);',
    '        System.out.print("你的名字：");',
    '        String name = in.nextLine();',
    '        System.out.println("你好，" + name + "！");',
    '    }',
    '}',''
  ].join('\n'),
  ts:'const squares = (n: number): number => n * n;\nconst values: number[] = [2, 3, 4];\nconsole.log(values.map(squares));\n',
  sql:"CREATE TABLE score (name TEXT, points INTEGER);\nINSERT INTO score VALUES ('Sky', 96), ('Moon', 87);\nSELECT name, points FROM score ORDER BY points DESC;\n",
  json:'{\n  "name": "InkRun",\n  "version": 1,\n  "local": true\n}\n',
  css:'body {\n  font: 16px/1.6 system-ui;\n  color: #1c365b;\n}\n',
  xml:'<?xml version="1.0" encoding="UTF-8"?>\n<note>你好</note>\n',
  md:'# 今天的计划\n\n- 学习编程\n- 写一个小程序\n',
  kt:'fun main() {\n    println("Hello, InkRun!")\n}\n',
  rs:'fn main() {\n    println!("Hello, InkRun!");\n}\n',
  sh:'#!/bin/sh\nname="InkRun"\ngreet() {\n    echo "Hello, $name!"\n}\ngreet\n',
  bat:'@echo off\nsetlocal\nset "name=InkRun"\ncall :greet\nexit /b\n\n:greet\necho Hello, %name%!\nexit /b\n',
  html:postcard.replace(/\r\n/g,'\n'),
  js:[
    'const data = [2, 4, 6, 8];',
    'const squares = data.map(n => n ** 2);',
    'console.log("平方", squares);',''
  ].join('\n')
};
export const templates={py:'main.py',c:'main.c',cpp:'main.cpp',java:'Main.java',js:'main.js',ts:'main.ts',sql:'queries.sql',html:'index.html',kt:'Main.kt',rs:'main.rs',sh:'main.sh',bat:'main.bat',
  doc:'文档.doc',docx:'文档.docx',txt:'笔记.txt',md:'笔记.md',json:'data.json',css:'style.css',xml:'layout.xml',other:'未命名'};

