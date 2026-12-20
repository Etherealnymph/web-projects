import {batchCommands} from './batch.js';

// Offline vocabulary only. Each language and embedded dialect has its own set.
// A keyword is inserted verbatim. The additional templates are separate choices.
const C='auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while _Alignas _Alignof _Atomic _Bool _Complex _Generic _Imaginary _Noreturn _Static_assert _Thread_local bool true false NULL size_t FILE EOF stdin stdout stderr int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t';
const Cpp=C+' alignas alignof and and_eq asm bitand bitor catch char8_t char16_t char32_t class compl concept consteval constexpr constinit const_cast co_await co_return co_yield decltype delete dynamic_cast explicit export false friend import module mutable namespace new noexcept not not_eq nullptr operator or or_eq override final private protected public reinterpret_cast requires static_assert static_cast template this thread_local throw true try typeid typename using virtual wchar_t xor xor_eq std string vector cout cin endl cerr map unordered_map array pair set queue stack deque list iterator optional unique_ptr shared_ptr';
const JS='as async await break case catch class const continue debugger default delete do else export extends false finally for from function get if import in instanceof let new null of return set static super switch this throw true try typeof undefined var void while with yield arguments console Array Boolean Date Error Infinity JSON Map Math NaN Number Object Promise Proxy RegExp Set String Symbol WeakMap WeakSet document window globalThis';
const TS=JS+' abstract any asserts bigint boolean constructor declare enum implements infer interface is keyof module namespace never number object override private protected public readonly satisfies string type unique unknown';
const Java='abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null var record sealed permits yield String StringBuilder System Integer Long Double Boolean Scanner Math List ArrayList Map HashMap Set HashSet Arrays Collections Exception Override';
const Python='False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda match case nonlocal not or pass raise return try while with yield self __init__ __name__ __main__ __file__ super Exception ValueError TypeError KeyError IndexError RuntimeError StopIteration';
const words={
  Batch:batchCommands,
  C,'C++':Cpp,'C / C++':Cpp,Java,Python,JavaScript:JS,JSX:JS,TypeScript:TS,TSX:TS,
  Kotlin:'as break class continue do else false for fun if in interface is null object package return super this throw true try typealias typeof val var when while by catch constructor delegate dynamic field file finally get import init param property receiver set where actual abstract annotation companion const crossinline data enum expect external final infix inline inner internal lateinit noinline open operator out override private protected public reified sealed suspend tailrec vararg value field it Any Int Long Double String Boolean Float Byte Char Unit List MutableList Map Array',
  'C#':'abstract as base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern false finally fixed float for foreach goto if implicit in int interface internal is lock long namespace new null object operator out override params private protected public readonly ref return sbyte sealed short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using virtual void volatile while async await dynamic get set init partial record required value var where yield Console List Dictionary String DateTime Task',
  Rust:'as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while abstract become box do final macro override priv try typeof unsized virtual yield Option Some None Result Ok Err String Vec HashMap bool char str u8 u16 u32 u64 u128 usize i8 i16 i32 i64 i128 isize f32 f64',
  SQL:'SELECT FROM WHERE ORDER BY ASC DESC LIMIT OFFSET GROUP HAVING JOIN INNER LEFT RIGHT FULL OUTER CROSS ON AS AND OR NOT LIKE GLOB REGEXP BETWEEN EXISTS IN IS NULL DISTINCT CASE WHEN THEN ELSE END UNION ALL WITH RECURSIVE INTERSECT EXCEPT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE VIEW INDEX TRIGGER DROP ALTER ADD COLUMN RENAME PRIMARY KEY FOREIGN REFERENCES DEFAULT CHECK UNIQUE AUTOINCREMENT CASCADE INTEGER REAL TEXT BLOB BOOLEAN DATETIME NUMERIC BEGIN TRANSACTION COMMIT ROLLBACK PRAGMA RETURNING REPLACE CONFLICT IF EXPLAIN VACUUM',
  Shell:'case do done elif else esac fi for function if in select then time until while break continue echo printf export local readonly return shift source test trap unset alias false true read let declare eval exec exit cd pwd ls cat mkdir cp mv grep sed awk sort find head tail cut tr wc sleep touch',
  JSON:'true false null',YAML:'true false null',
  CSS:'align-content align-items align-self animation appearance aspect-ratio background background-color background-image background-size border border-color border-radius bottom box-shadow box-sizing color content cursor display filter flex flex-direction flex-grow flex-wrap font font-family font-size font-weight gap grid grid-template-columns grid-template-rows height inset justify-content left letter-spacing line-height margin margin-top margin-bottom margin-inline max-height max-width min-height min-width object-fit opacity outline overflow overflow-x overflow-y padding padding-inline padding-left padding-right padding-top padding-bottom pointer-events position right text-align text-decoration text-overflow text-shadow top transform transition user-select visibility white-space width z-index absolute block center column fixed hidden inline-block none relative solid sticky transparent'
};

const functions={
  C:'printf scanf puts getchar putchar fgets strlen strcpy strncpy strcat strcmp strncmp strstr strchr sprintf snprintf fprintf fscanf fputs fgetc fopen fclose fread fwrite fflush perror malloc calloc realloc free memcpy memmove memset memcmp atoi atof strtol abs rand srand qsort sqrt pow fabs ceil floor round sin cos tan log exp time exit assert',
  Python:'print input range len open abs all any ascii bin bool bytearray bytes callable chr complex dict dir divmod enumerate eval filter float format frozenset getattr globals hasattr hash help hex id int isinstance issubclass iter list locals map max min next oct ord pow repr reversed round set slice sorted str sum tuple type vars zip',
  JavaScript:'fetch alert confirm prompt parseInt parseFloat isNaN isFinite setTimeout setInterval clearTimeout clearInterval queueMicrotask requestAnimationFrame encodeURIComponent decodeURIComponent require readline',
  Java:'printf println print',
  Kotlin:'print println readln readLine listOf mutableListOf arrayOf mapOf require check repeat',
  'C#':'WriteLine Write ReadLine',
  SQL:'COUNT AVG SUM MIN MAX ROUND COALESCE UPPER LOWER LENGTH ABS SUBSTR REPLACE GROUP_CONCAT CAST DATE TIME DATETIME STRFTIME',
  Rust:'println print format'
};
functions['C++']=functions['C / C++']=functions.C+' sort reverse swap max min lower_bound upper_bound make_pair move getline to_string stoi stod make_unique make_shared';
functions.JSX=functions.TypeScript=functions.TSX=functions.JavaScript;
const vocab=new Map();
export function vocabulary(lang){
  if(!vocab.has(lang)){
    const all=new Map();
    for(const type of ['keyword','function']){
      const source=(type==='function'?functions:words)[lang]||'';
      for(const label of source.split(/\s+/))if(label)
        all.set(label,{label,type,boost:type==='keyword'?42:22});
    }
    vocab.set(lang,Array.from(all.values()));
  }
  return vocab.get(lang);
}

// Numbered fields follow the editor's indentation setting and Tab order.
const control=[
  ['if','if ( … ) { … }','if (#{1:condition}) {\n\t#{0}\n}'],
  ['else','else { … }','else {\n\t#{0}\n}'],
  ['else if','else if ( … ) { … }','else if (#{1:condition}) {\n\t#{0}\n}'],
  ['while','while ( … ) { … }','while (#{1:condition}) {\n\t#{0}\n}'],
  ['do','do { … } while ( … );','do {\n\t#{1}\n} while (#{2:condition});'],
  ['switch','switch ( … ) { … }','switch (#{1:value}) {\n\tcase #{2:1}:\n\t\t#{0}\n\t\tbreak;\n\tdefault:\n\t\tbreak;\n}'],
  ['case','case … : … break;','case #{1:1}:\n\t#{0}\n\tbreak;']
];
const forLoop=['for','for (int i = 0; i < …; i++)','for (int i = 0; i < #{1:n}; i++) {\n\t#{0}\n}'];
const mainC=['main','int main() { … }','int main() {\n\t#{0}\n\treturn 0;\n}'];
const ccBlocks=[forLoop,...control,mainC,
  ['struct','struct … { … };','struct #{1:Name} {\n\t#{0}\n};'],
  ['typedef','typedef struct { … } …;','typedef struct {\n\t#{2}\n} #{1:Name};'],
  ['define','#define …','#define #{1:NAME} #{0}'],
  ['include','#include <stdio.h>','#include <stdio.h>'],
  ['include','#include <stdlib.h>','#include <stdlib.h>'],
  ['include','#include <string.h>','#include <string.h>']];
const plusBlocks=[...ccBlocks,['include','#include <iostream>','#include <iostream>'],
  ['include','#include <vector>','#include <vector>'],
  ['using','using namespace std;','using namespace std;'],
  ['class','class … { … };','class #{1:Name} {\npublic:\n\t#{0}\n};']];
const pyBlocks=[
  ['for','for i in range(…):','for i in range(#{1:n}):\n\t#{0}'],
  ['while','while … :','while #{1:condition}:\n\t#{0}'],
  ['if','if … :','if #{1:condition}:\n\t#{0}'],
  ['elif','elif … :','elif #{1:condition}:\n\t#{0}'],
  ['else','else:','else:\n\t#{0}'],
  ['def','def … (…):','def #{1:name}(#{2}):\n\t#{0}'],
  ['class','class … :','class #{1:Name}:\n\t#{0}'],
  ['from','from … import …','from #{1:module} import #{0}'],
  ['try','try: … except …','try:\n\t#{1}\nexcept #{2:Exception} as e:\n\t#{0}'],
  ['with','with open(…) as f:','with open("#{1}", "r") as f:\n\t#{0}'],
  ['main','if __name__ == "__main__":','if __name__ == "__main__":\n\t#{0}']
];
const jsBlocks=[
  ['for','for (let i = 0; i < …; i++)','for (let i = 0; i < #{1:n}; i++) {\n\t#{0}\n}'],
  ['function','function … (…) { … }','function #{1:name}(#{2}) {\n\t#{0}\n}'],
  ['try','try { … } catch ( … )','try {\n\t#{1}\n} catch (error) {\n\t#{0}\n}'],
  ['class','class … { … }','class #{1:Name} {\n\t#{0}\n}'],...control
];
const blocks={
  C:ccBlocks,'C++':plusBlocks,'C / C++':plusBlocks,Python:pyBlocks,
  JavaScript:jsBlocks,TypeScript:jsBlocks,JSX:jsBlocks,TSX:jsBlocks,
  Java:[forLoop,...control,['main','public static void main(…)','public static void main(String[] args) {\n\t#{0}\n}'],
    ['class','class … { … }','class #{1:Name} {\n\t#{0}\n}'],
    ['try','try { … } catch ( … )','try {\n\t#{1}\n} catch (Exception e) {\n\t#{0}\n}']],
  'C#':[forLoop,...control,['foreach','foreach (var … in …)','foreach (var #{1:item} in #{2:items}) {\n\t#{0}\n}']],
  Kotlin:[['for','for (i in 0 until …)','for (i in 0 until #{1:n}) {\n\t#{0}\n}'],
    ['fun','fun … (…) { … }','fun #{1:name}(#{2}) {\n\t#{0}\n}'],...control.slice(0,4)],
  Rust:[['fn','fn … (…) { … }','fn #{1:name}(#{2}) {\n\t#{0}\n}'],
    ['for','for i in 0..… { … }','for i in 0..#{1:n} {\n\t#{0}\n}']],
  Batch:[['set','set "变量=值"','set "#{1:name}=#{2:value}"#{0}'],
    ['if','if exist … ( … )','if exist "#{1:file}" (\n\t#{0}\n)'],
    ['for','for %%i in (…) do (…)','for %%i in (#{1:*.txt}) do (\n\t#{0}\n)'],
    ['echo','@echo off','@echo off\n#{0}']],
  Shell:[['if','if … ; then … fi','if #{1:condition}; then\n\t#{0}\nfi'],
    ['for','for … in … ; do … done','for #{1:i} in #{2:items}; do\n\t#{0}\ndone']]
};
export const blocksFor=lang=>blocks[lang]||[];
