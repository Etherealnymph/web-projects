.class public final Lcom/etherealnymph/courseflow/Palette;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field public static final COURSE_COLORS:[I

.field public static final NOTE_COLORS:[I


# instance fields
.field public final accent:I

.field public final accentSoft:I

.field public final bg:I

.field public final bgAlt:I

.field public final blue:I

.field public final danger:I

.field public final dark:Z

.field public final faint:I

.field public final gold:I

.field public final ink:I

.field public final line:I

.field public final onPrimary:I

.field public final primary:I

.field public final primarySoft:I

.field public final sub:I

.field public final surface:I

.field public final surfaceAlt:I


# direct methods
.method static constructor <clinit>()V
    .registers 1

    const/16 v0, 0x8

    new-array v0, v0, [I

    .line 29
    fill-array-data v0, :array_12

    sput-object v0, Lcom/etherealnymph/courseflow/Palette;->COURSE_COLORS:[I

    const/4 v0, 0x6

    new-array v0, v0, [I

    .line 34
    fill-array-data v0, :array_26

    sput-object v0, Lcom/etherealnymph/courseflow/Palette;->NOTE_COLORS:[I

    return-void

    :array_12
    .array-data 4
        -0xf0859c
        -0xca9376
        -0x3f75d2
        -0x8a9c58
        -0x1ea7d2
        -0xd48588
        -0x7592c5
        -0x64b295
    .end array-data

    :array_26
    .array-data 4
        -0xf0859c
        -0xca9376
        -0x3f75d2
        -0x8a9c58
        -0x1ea7d2
        -0x9282bb
    .end array-data
.end method

.method public constructor <init>(Z)V
    .registers 3

    .line 39
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 40
    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/Palette;->dark:Z

    if-eqz p1, :cond_56

    const p1, -0xefeade

    .line 42
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->bg:I

    const p1, -0xeae3d3

    .line 43
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->bgAlt:I

    const p1, -0xe3dac9

    .line 44
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->surface:I

    const p1, -0xdacfb9

    .line 45
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    const p1, -0xe0b01

    .line 46
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const p1, -0x423520

    .line 47
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const p1, -0x665539

    .line 48
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const p1, -0xc9b99d

    .line 49
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->line:I

    const p1, -0x6d3001

    .line 50
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const p1, -0xdfc19d    # -2.130004E38f

    .line 51
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    const p1, -0xf8e0ca

    .line 52
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->onPrimary:I

    const/16 p1, -0x749a

    .line 53
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->accent:I

    const p1, -0xc5dbe2

    .line 54
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->accentSoft:I

    const p1, -0x184a99

    .line 55
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->gold:I

    const p1, -0x7c4927

    .line 56
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->blue:I

    const/16 p1, -0x7374

    .line 58
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->danger:I

    goto :goto_9e

    :cond_56
    const p1, -0xc0904

    .line 60
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->bg:I

    const v0, -0x161106

    .line 61
    iput v0, p0, Lcom/etherealnymph/courseflow/Palette;->bgAlt:I

    const/4 v0, -0x1

    .line 62
    iput v0, p0, Lcom/etherealnymph/courseflow/Palette;->surface:I

    .line 63
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    const p1, -0xebdcc4

    .line 64
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const p1, -0xb8a588

    .line 65
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const p1, -0x9d8c70

    .line 66
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const p1, -0x291f10

    .line 67
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->line:I

    const p1, -0xcea052

    .line 68
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const p1, -0x1d1101

    .line 69
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    .line 70
    iput v0, p0, Lcom/etherealnymph/courseflow/Palette;->onPrimary:I

    const p1, -0x1ea7d2

    .line 71
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->accent:I

    const p1, -0x41a24

    .line 72
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->accentSoft:I

    const p1, -0x5686de

    .line 73
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->gold:I

    const p1, -0xca9376

    .line 74
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->blue:I

    const p1, -0x38bbc2

    .line 76
    iput p1, p0, Lcom/etherealnymph/courseflow/Palette;->danger:I

    :goto_9e
    return-void
.end method

.method public static alpha(II)I
    .registers 4

    .line 97
    invoke-static {p0}, Landroid/graphics/Color;->red(I)I

    move-result v0

    invoke-static {p0}, Landroid/graphics/Color;->green(I)I

    move-result v1

    invoke-static {p0}, Landroid/graphics/Color;->blue(I)I

    move-result p0

    invoke-static {p1, v0, v1, p0}, Landroid/graphics/Color;->argb(IIII)I

    move-result p0

    return p0
.end method

.method public static blend(FII)I
    .registers 7

    const/high16 v0, 0x3f800000    # 1.0f

    .line 89
    invoke-static {v0, p0}, Ljava/lang/Math;->min(FF)F

    move-result p0

    const/4 v1, 0x0

    invoke-static {v1, p0}, Ljava/lang/Math;->max(FF)F

    move-result p0

    .line 90
    invoke-static {p1}, Landroid/graphics/Color;->red(I)I

    move-result v1

    int-to-float v1, v1

    mul-float/2addr v1, p0

    invoke-static {p2}, Landroid/graphics/Color;->red(I)I

    move-result v2

    int-to-float v2, v2

    sub-float/2addr v0, p0

    mul-float/2addr v2, v0

    add-float/2addr v2, v1

    invoke-static {v2}, Ljava/lang/Math;->round(F)I

    move-result v1

    .line 91
    invoke-static {p1}, Landroid/graphics/Color;->green(I)I

    move-result v2

    int-to-float v2, v2

    mul-float/2addr v2, p0

    invoke-static {p2}, Landroid/graphics/Color;->green(I)I

    move-result v3

    int-to-float v3, v3

    mul-float/2addr v3, v0

    add-float/2addr v3, v2

    invoke-static {v3}, Ljava/lang/Math;->round(F)I

    move-result v2

    .line 92
    invoke-static {p1}, Landroid/graphics/Color;->blue(I)I

    move-result p1

    int-to-float p1, p1

    mul-float/2addr p1, p0

    invoke-static {p2}, Landroid/graphics/Color;->blue(I)I

    move-result p0

    int-to-float p0, p0

    mul-float/2addr p0, v0

    add-float/2addr p0, p1

    invoke-static {p0}, Ljava/lang/Math;->round(F)I

    move-result p0

    .line 93
    invoke-static {v1, v2, p0}, Landroid/graphics/Color;->rgb(III)I

    move-result p0

    return p0
.end method
