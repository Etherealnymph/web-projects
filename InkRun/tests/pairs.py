"""Pair insertion, caret behavior, escaping, IME-style input and the touch bar."""
import os
from pathlib import Path
from playwright.sync_api import expect
from screen import launch, do, act, image, local, sync_playwright

os.chdir(Path(__file__).resolve().parents[1])
server,site=local()
with sync_playwright() as pw:
    p,browser,errors=launch(pw,site,width=390,height=685)
    body=p.locator('.cm-content')
    def text():
        return '\n'.join(body.locator('.cm-line').all_text_contents())
    def clear():
        body.focus()
        p.keyboard.press('Escape')
        p.keyboard.press('Control+a')
        p.keyboard.press('Backspace')
    def key(val):
        p.locator('.key-scroll').get_by_text(val,exact=True).tap()
    def new(lang):
        do(p,'new');act(p,'ext-'+lang);act(p,'create')
        if p.locator('#hintCode').is_visible():p.click('#hintCode')
        body.focus()
    def toggle(on):
        do(p,'menu');act(p,'settings')
        p.locator('[data-option=autoPair]').set_checked(on)
        p.locator('#sheetFooter [data-do=dismiss]').click()
    def verify(expectation):
        assert text()==expectation,(text(),expectation)
    try:
        new('c')
        for pair in ['()','[]','{}','""',"''",'\x60\x60','（）','【】','“”','‘’','「」','《》','〈〉','［］','｛｝','『』','«»']:
            clear()
            p.keyboard.insert_text(pair[0])
            verify(pair)
            p.keyboard.insert_text('x')
            verify(pair[0]+'x'+pair[1])
            p.keyboard.insert_text(pair[1])
            p.keyboard.insert_text(';')
            verify(pair[0]+'x'+pair[1]+';')
            clear()
            p.keyboard.insert_text(pair[0]);p.keyboard.press('Backspace')
            verify('')
        for pair in ['()','[]','{}','""',"''",'\x60\x60']:
            clear()
            key(pair[0]);verify(pair)
            p.keyboard.insert_text('x');key(pair[1]);key('+')
            verify(pair[0]+'x'+pair[1]+'+')
        clear()
        p.keyboard.type('call')
        key('(');key('[');key('"')
        p.keyboard.insert_text('ink')
        verify('call(["ink"])')
        image(p,'paired')
        key('"');key(']');key(')');key(';')
        verify('call(["ink"]);')
        clear();p.keyboard.insert_text('chosenValue')
        p.keyboard.press('Control+a');key('(')
        verify('(chosenValue)')
        p.keyboard.press('Control+z');verify('chosenValue')
        clear();p.keyboard.insert_text('chosenValue')
        p.keyboard.press('Control+a');p.keyboard.type('"')
        verify('"chosenValue"')
        clear();p.keyboard.type('a < b')
        verify('a < b')
        clear();p.keyboard.insert_text('#include ');key('<')
        verify('#include <>')
        p.keyboard.press('Backspace');verify('#include ')
        p.keyboard.type('<');p.keyboard.insert_text('stdio.h');key('>');verify('#include <stdio.h>')
        clear();p.keyboard.insert_text('chosenValue');p.keyboard.press('Control+a');key('"')
        verify('"chosenValue"')
        clear();p.keyboard.insert_text('int value = 2;');p.keyboard.press('Enter')
        p.keyboard.insert_text('printf("hello");')
        verify('int value = 2;\nprintf("hello");')
        clear();p.keyboard.type('"a\\"b"')
        verify('"a\\"b"')
        clear();p.keyboard.insert_text('printf("");')
        p.keyboard.press('Home')
        for _ in range(8):p.keyboard.press('ArrowRight')
        p.keyboard.insert_text('name');key('"');key(')');verify('printf("name");')
        clear();do(p,'customKeys');p.fill('#keyCombos','() [] "" ==')
        act(p,'saveKeys');key('()');verify('()')
        p.keyboard.insert_text('value');verify('(value)')
        clear();key('==');verify('==')
        clear();toggle(False);body.focus();key('(');verify('(')
        p.keyboard.type('[');verify('([')
        p.wait_for_timeout(600);p.reload();p.wait_for_selector('#keys')
        clear();key('{');verify('{')
        clear();toggle(True);body.focus();key('{');verify('{}')
        new('py');p.keyboard.type('print("hello")');verify('print("hello")')
        new('js');p.keyboard.type('const label = \x60ok\x60');verify('const label = \x60ok\x60')
        new('txt');p.keyboard.insert_text('《');p.keyboard.insert_text('书名');p.keyboard.insert_text('》')
        verify('《书名》')
        assert not errors,errors
        print('PASS keyboard and touch, wrapping, deletion, undo, nested pairs, existing quotes, escaping, header vs comparison, saved setting, ordinary text.')
    except:
        image(p,'pairs-error')
        print('Document',repr(text()),errors[:2])
        raise
    finally:
        browser.close()
server.shutdown()
