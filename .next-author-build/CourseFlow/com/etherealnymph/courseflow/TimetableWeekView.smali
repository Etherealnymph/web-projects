.class public final Lcom/etherealnymph/courseflow/TimetableWeekView;
.super Landroid/view/View;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I


# instance fields
.field private columnWidth:F

.field private downX:F

.field private downY:F

.field private gutter:I

.field private headerHeight:I

.field private final hits:Ljava/util/ArrayList;

.field private layoutWidth:I

.field private listener:Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

.field private moved:Z

.field private final p:Lcom/etherealnymph/courseflow/Palette;

.field private final paint:Landroid/graphics/Paint;

.field private final rect:Landroid/graphics/RectF;

.field private rowHeight:I

.field private selectedDay:I

.field private selectedSlot:I

.field private table:Lcom/etherealnymph/courseflow/Store$Vault;

.field private final textPaint:Landroid/text/TextPaint;

.field private final touchSlop:I

.field private weekMonday:Ljava/time/LocalDate;

.field private weekNumber:I


# direct methods
.method public constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;)V
    .registers 5

    .line 60
    invoke-direct {p0, p1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 26
    new-instance v0, Landroid/graphics/Paint;

    const/4 v1, 0x1

    invoke-direct {v0, v1}, Landroid/graphics/Paint;-><init>(I)V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->paint:Landroid/graphics/Paint;

    .line 27
    new-instance v0, Landroid/text/TextPaint;

    invoke-direct {v0, v1}, Landroid/text/TextPaint;-><init>(I)V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->textPaint:Landroid/text/TextPaint;

    .line 28
    new-instance v0, Landroid/graphics/RectF;

    invoke-direct {v0}, Landroid/graphics/RectF;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rect:Landroid/graphics/RectF;

    .line 30
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->weekMonday:Ljava/time/LocalDate;

    .line 33
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->hits:Ljava/util/ArrayList;

    const/4 v0, -0x1

    .line 38
    iput v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->layoutWidth:I

    .line 43
    iput v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedSlot:I

    .line 61
    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->p:Lcom/etherealnymph/courseflow/Palette;

    const/high16 p2, 0x42580000    # 54.0f

    .line 62
    invoke-static {p1, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p2

    iput p2, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rowHeight:I

    const/high16 p2, 0x42780000    # 62.0f

    .line 63
    invoke-static {p1, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p2

    iput p2, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->headerHeight:I

    const/high16 p2, 0x42300000    # 44.0f

    .line 64
    invoke-static {p1, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p2

    iput p2, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    .line 65
    invoke-static {p1}, Landroid/view/ViewConfiguration;->get(Landroid/content/Context;)Landroid/view/ViewConfiguration;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/ViewConfiguration;->getScaledTouchSlop()I

    move-result p1

    iput p1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->touchSlop:I

    .line 66
    invoke-virtual {p0, v1}, Landroid/view/View;->setClickable(Z)V

    .line 67
    invoke-virtual {p0, v1}, Landroid/view/View;->setFocusable(Z)V

    return-void
.end method

.method private label(Ljava/lang/String;IFIZ)Landroid/text/StaticLayout;
    .registers 9

    if-eqz p1, :cond_4b

    .line 261
    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_9

    goto :goto_4b

    .line 262
    :cond_9
    new-instance v0, Landroid/text/TextPaint;

    const/4 v1, 0x1

    invoke-direct {v0, v1}, Landroid/text/TextPaint;-><init>(I)V

    if-eqz p5, :cond_14

    .line 263
    sget-object v2, Lcom/etherealnymph/courseflow/Ui;->MEDIUM:Landroid/graphics/Typeface;

    goto :goto_16

    :cond_14
    sget-object v2, Lcom/etherealnymph/courseflow/Ui;->REGULAR:Landroid/graphics/Typeface;

    :goto_16
    invoke-virtual {v0, v2}, Landroid/graphics/Paint;->setTypeface(Landroid/graphics/Typeface;)Landroid/graphics/Typeface;

    .line 265
    invoke-virtual {p0}, Landroid/view/View;->getResources()Landroid/content/res/Resources;

    move-result-object p0

    invoke-virtual {p0}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object p0

    const/4 v2, 0x2

    .line 264
    invoke-static {v2, p3, p0}, Landroid/util/TypedValue;->applyDimension(IFLandroid/util/DisplayMetrics;)F

    move-result p0

    invoke-virtual {v0, p0}, Landroid/graphics/Paint;->setTextSize(F)V

    .line 266
    invoke-virtual {v0, p4}, Landroid/graphics/Paint;->setColor(I)V

    .line 267
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result p0

    const/4 p3, 0x0

    invoke-static {p1, p3, p0, v0, p2}, Landroid/text/StaticLayout$Builder;->obtain(Ljava/lang/CharSequence;IILandroid/text/TextPaint;I)Landroid/text/StaticLayout$Builder;

    move-result-object p0

    if-eqz p5, :cond_38

    move v1, v2

    .line 268
    :cond_38
    invoke-virtual {p0, v1}, Landroid/text/StaticLayout$Builder;->setMaxLines(I)Landroid/text/StaticLayout$Builder;

    move-result-object p0

    invoke-virtual {p0, p3}, Landroid/text/StaticLayout$Builder;->setIncludePad(Z)Landroid/text/StaticLayout$Builder;

    move-result-object p0

    sget-object p1, Landroid/text/TextUtils$TruncateAt;->END:Landroid/text/TextUtils$TruncateAt;

    .line 269
    invoke-virtual {p0, p1}, Landroid/text/StaticLayout$Builder;->setEllipsize(Landroid/text/TextUtils$TruncateAt;)Landroid/text/StaticLayout$Builder;

    move-result-object p0

    invoke-virtual {p0}, Landroid/text/StaticLayout$Builder;->build()Landroid/text/StaticLayout;

    move-result-object p0

    return-object p0

    :cond_4b
    :goto_4b
    const/4 p0, 0x0

    return-object p0
.end method

.method private slotCount()I
    .registers 2

    .line 88
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez p0, :cond_6

    const/4 p0, 0x0

    goto :goto_11

    :cond_6
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->size()I

    move-result p0

    const/4 v0, 0x1

    invoke-static {p0, v0}, Ljava/lang/Math;->max(II)I

    move-result p0

    :goto_11
    return p0
.end method


# virtual methods
.method protected final onDraw(Landroid/graphics/Canvas;)V
    .registers 27

    move-object/from16 v0, p0

    move-object/from16 v7, p1

    .line 149
    invoke-super/range {p0 .. p1}, Landroid/view/View;->onDraw(Landroid/graphics/Canvas;)V

    .line 150
    iget-object v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez v1, :cond_c

    return-void

    .line 151
    :cond_c
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getWidth()I

    move-result v8

    .line 152
    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/TimetableWeekView;->slotCount()I

    move-result v9

    .line 153
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    sub-int v1, v8, v1

    int-to-float v1, v1

    const/high16 v10, 0x40e00000    # 7.0f

    div-float/2addr v1, v10

    iput v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->columnWidth:F

    .line 154
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->headerHeight:I

    int-to-float v11, v1

    .line 156
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v1

    const/4 v2, 0x1

    .line 157
    :goto_26
    iget-object v13, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rect:Landroid/graphics/RectF;

    iget-object v14, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->paint:Landroid/graphics/Paint;

    iget-object v15, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->textPaint:Landroid/text/TextPaint;

    const/high16 v10, 0x40000000    # 2.0f

    const-wide/16 v16, 0x1

    const/4 v12, 0x7

    iget-object v3, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->p:Lcom/etherealnymph/courseflow/Palette;

    if-gt v2, v12, :cond_149

    .line 158
    iget-object v12, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->weekMonday:Ljava/time/LocalDate;

    int-to-long v6, v2

    sub-long v6, v6, v16

    invoke-virtual {v12, v6, v7}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v6

    .line 159
    iget v7, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v7, v7

    add-int/lit8 v12, v2, -0x1

    int-to-float v12, v12

    iget v4, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->columnWidth:F

    mul-float v16, v12, v4

    add-float v16, v16, v7

    div-float/2addr v4, v10

    add-float v4, v4, v16

    .line 160
    invoke-virtual {v6, v1}, Ljava/time/LocalDate;->equals(Ljava/lang/Object;)Z

    move-result v7

    .line 161
    iget v5, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedDay:I

    if-ne v2, v5, :cond_58

    const/16 v20, 0x1

    goto :goto_5a

    :cond_58
    const/16 v20, 0x0

    :goto_5a
    if-eqz v20, :cond_c4

    .line 163
    iget v5, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v5, v5

    iget v10, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->columnWidth:F

    mul-float/2addr v12, v10

    add-float/2addr v12, v5

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v5

    const/high16 v10, 0x40000000    # 2.0f

    invoke-static {v5, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    int-to-float v5, v5

    add-float/2addr v12, v5

    .line 164
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v5

    const/high16 v10, 0x40800000    # 4.0f

    invoke-static {v5, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    int-to-float v5, v5

    iget v10, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v10, v10

    move/from16 v21, v8

    int-to-float v8, v2

    move/from16 v22, v11

    iget v11, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->columnWidth:F

    mul-float/2addr v8, v11

    add-float/2addr v8, v10

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v10

    const/high16 v11, 0x40000000    # 2.0f

    invoke-static {v10, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    int-to-float v10, v10

    sub-float/2addr v8, v10

    iget v10, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->headerHeight:I

    .line 165
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v11

    move/from16 v23, v9

    const/high16 v9, 0x40800000    # 4.0f

    invoke-static {v11, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    sub-int/2addr v10, v9

    int-to-float v9, v10

    .line 163
    invoke-virtual {v13, v12, v5, v8, v9}, Landroid/graphics/RectF;->set(FFFF)V

    .line 166
    iget v5, v3, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    invoke-virtual {v14, v5}, Landroid/graphics/Paint;->setColor(I)V

    .line 167
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v5

    const/high16 v8, 0x41400000    # 12.0f

    invoke-static {v5, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    int-to-float v5, v5

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v9

    invoke-static {v9, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    int-to-float v8, v8

    move-object/from16 v10, p1

    invoke-virtual {v10, v13, v5, v8, v14}, Landroid/graphics/Canvas;->drawRoundRect(Landroid/graphics/RectF;FFLandroid/graphics/Paint;)V

    goto :goto_cc

    :cond_c4
    move-object/from16 v10, p1

    move/from16 v21, v8

    move/from16 v23, v9

    move/from16 v22, v11

    .line 169
    :goto_cc
    sget-object v5, Lcom/etherealnymph/courseflow/Ui;->MEDIUM:Landroid/graphics/Typeface;

    invoke-virtual {v15, v5}, Landroid/graphics/Paint;->setTypeface(Landroid/graphics/Typeface;)Landroid/graphics/Typeface;

    .line 170
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v8

    const/high16 v9, 0x41300000    # 11.0f

    invoke-static {v8, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    int-to-float v8, v8

    invoke-virtual {v15, v8}, Landroid/graphics/Paint;->setTextSize(F)V

    .line 171
    sget-object v8, Landroid/graphics/Paint$Align;->CENTER:Landroid/graphics/Paint$Align;

    invoke-virtual {v15, v8}, Landroid/graphics/Paint;->setTextAlign(Landroid/graphics/Paint$Align;)V

    if-nez v20, :cond_ec

    if-eqz v7, :cond_e9

    goto :goto_ec

    .line 172
    :cond_e9
    iget v8, v3, Lcom/etherealnymph/courseflow/Palette;->sub:I

    goto :goto_ee

    :cond_ec
    :goto_ec
    iget v8, v3, Lcom/etherealnymph/courseflow/Palette;->primary:I

    :goto_ee
    invoke-virtual {v15, v8}, Landroid/graphics/Paint;->setColor(I)V

    .line 173
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->weekShort(I)Ljava/lang/String;

    move-result-object v8

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v9

    const/high16 v11, 0x41c00000    # 24.0f

    invoke-static {v9, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    int-to-float v9, v9

    invoke-virtual {v10, v8, v4, v9, v15}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    if-eqz v20, :cond_106

    goto :goto_108

    .line 174
    :cond_106
    sget-object v5, Lcom/etherealnymph/courseflow/Ui;->REGULAR:Landroid/graphics/Typeface;

    :goto_108
    invoke-virtual {v15, v5}, Landroid/graphics/Paint;->setTypeface(Landroid/graphics/Typeface;)Landroid/graphics/Typeface;

    .line 175
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v5

    const/high16 v8, 0x41200000    # 10.0f

    invoke-static {v5, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    int-to-float v5, v5

    invoke-virtual {v15, v5}, Landroid/graphics/Paint;->setTextSize(F)V

    if-nez v20, :cond_121

    if-eqz v7, :cond_11e

    goto :goto_121

    .line 176
    :cond_11e
    iget v3, v3, Lcom/etherealnymph/courseflow/Palette;->faint:I

    goto :goto_123

    :cond_121
    :goto_121
    iget v3, v3, Lcom/etherealnymph/courseflow/Palette;->primary:I

    :goto_123
    invoke-virtual {v15, v3}, Landroid/graphics/Paint;->setColor(I)V

    .line 177
    invoke-virtual {v6}, Ljava/time/LocalDate;->getDayOfMonth()I

    move-result v3

    invoke-static {v3}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v3

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v5

    const/high16 v6, 0x42300000    # 44.0f

    invoke-static {v5, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    int-to-float v5, v5

    invoke-virtual {v10, v3, v4, v5, v15}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    add-int/lit8 v2, v2, 0x1

    move-object v7, v10

    move/from16 v8, v21

    move/from16 v11, v22

    move/from16 v9, v23

    const/high16 v10, 0x40e00000    # 7.0f

    goto/16 :goto_26

    :cond_149
    move-object v10, v7

    move/from16 v21, v8

    move/from16 v23, v9

    move/from16 v22, v11

    const/high16 v8, 0x41400000    # 12.0f

    const/high16 v9, 0x40800000    # 4.0f

    .line 181
    sget-object v2, Lcom/etherealnymph/courseflow/Ui;->MEDIUM:Landroid/graphics/Typeface;

    invoke-virtual {v15, v2}, Landroid/graphics/Paint;->setTypeface(Landroid/graphics/Typeface;)Landroid/graphics/Typeface;

    .line 182
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v2

    const/high16 v4, 0x41200000    # 10.0f

    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    int-to-float v2, v2

    invoke-virtual {v15, v2}, Landroid/graphics/Paint;->setTextSize(F)V

    .line 183
    sget-object v2, Landroid/graphics/Paint$Align;->CENTER:Landroid/graphics/Paint$Align;

    invoke-virtual {v15, v2}, Landroid/graphics/Paint;->setTextAlign(Landroid/graphics/Paint$Align;)V

    .line 184
    iget v2, v3, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-virtual {v15, v2}, Landroid/graphics/Paint;->setColor(I)V

    .line 185
    iget v2, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v4

    const/high16 v7, 0x41100000    # 9.0f

    invoke-static {v4, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    sub-int/2addr v2, v4

    int-to-float v2, v2

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v4

    const/high16 v5, 0x41a00000    # 20.0f

    invoke-static {v4, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    int-to-float v4, v4

    const-string v5, "\u5468"

    invoke-virtual {v10, v5, v2, v4, v15}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    const/4 v2, -0x1

    const/4 v4, 0x1

    :goto_191
    if-gt v4, v12, :cond_1aa

    .line 189
    iget-object v5, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->weekMonday:Ljava/time/LocalDate;

    int-to-long v8, v4

    sub-long v8, v8, v16

    invoke-virtual {v5, v8, v9}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v5

    invoke-virtual {v5, v1}, Ljava/time/LocalDate;->equals(Ljava/lang/Object;)Z

    move-result v5

    if-eqz v5, :cond_1a3

    move v2, v4

    :cond_1a3
    add-int/lit8 v4, v4, 0x1

    const/high16 v8, 0x41400000    # 12.0f

    const/high16 v9, 0x40800000    # 4.0f

    goto :goto_191

    :cond_1aa
    iget v8, v3, Lcom/etherealnymph/courseflow/Palette;->primary:I

    iget-boolean v9, v3, Lcom/etherealnymph/courseflow/Palette;->dark:Z

    if-lez v2, :cond_1e2

    if-eqz v9, :cond_1b5

    const/16 v1, 0xe

    goto :goto_1b7

    :cond_1b5
    const/16 v1, 0xa

    .line 192
    :goto_1b7
    invoke-static {v8, v1}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v1

    invoke-virtual {v14, v1}, Landroid/graphics/Paint;->setColor(I)V

    .line 193
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v1, v1

    add-int/lit8 v4, v2, -0x1

    int-to-float v4, v4

    iget v5, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->columnWidth:F

    mul-float/2addr v4, v5

    add-float/2addr v4, v1

    int-to-float v2, v2

    mul-float/2addr v2, v5

    add-float v5, v2, v1

    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rowHeight:I

    mul-int v1, v1, v23

    int-to-float v1, v1

    add-float v6, v22, v1

    move-object/from16 v1, p1

    move v2, v4

    move-object v11, v3

    move/from16 v3, v22

    move v4, v5

    const/high16 v7, 0x40800000    # 4.0f

    move v5, v6

    move-object v6, v14

    invoke-virtual/range {v1 .. v6}, Landroid/graphics/Canvas;->drawRect(FFFFLandroid/graphics/Paint;)V

    goto :goto_1e5

    :cond_1e2
    move-object v11, v3

    const/high16 v7, 0x40800000    # 4.0f

    .line 196
    :goto_1e5
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedDay:I

    const/4 v2, 0x1

    if-lt v1, v2, :cond_21a

    if-gt v1, v12, :cond_21a

    if-eqz v9, :cond_1f1

    const/16 v1, 0x19

    goto :goto_1f3

    :cond_1f1
    const/16 v1, 0x11

    .line 197
    :goto_1f3
    invoke-static {v8, v1}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v1

    invoke-virtual {v14, v1}, Landroid/graphics/Paint;->setColor(I)V

    .line 198
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v1, v1

    iget v2, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedDay:I

    add-int/lit8 v3, v2, -0x1

    int-to-float v3, v3

    iget v4, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->columnWidth:F

    mul-float/2addr v3, v4

    add-float/2addr v3, v1

    int-to-float v2, v2

    mul-float/2addr v2, v4

    add-float v4, v2, v1

    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rowHeight:I

    mul-int v1, v1, v23

    int-to-float v1, v1

    add-float v5, v22, v1

    move-object/from16 v1, p1

    move v2, v3

    move/from16 v3, v22

    move-object v6, v14

    invoke-virtual/range {v1 .. v6}, Landroid/graphics/Canvas;->drawRect(FFFFLandroid/graphics/Paint;)V

    .line 201
    :cond_21a
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedSlot:I

    iget v8, v11, Lcom/etherealnymph/courseflow/Palette;->accent:I

    if-ltz v1, :cond_258

    move/from16 v12, v23

    if-ge v1, v12, :cond_255

    if-eqz v9, :cond_229

    const/16 v1, 0x12

    goto :goto_22b

    :cond_229
    const/16 v1, 0xd

    .line 202
    :goto_22b
    invoke-static {v8, v1}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v1

    invoke-virtual {v14, v1}, Landroid/graphics/Paint;->setColor(I)V

    .line 203
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v2, v1

    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedSlot:I

    iget v3, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rowHeight:I

    mul-int v4, v1, v3

    int-to-float v4, v4

    add-float v4, v22, v4

    move/from16 v6, v21

    int-to-float v5, v6

    const/16 v17, 0x1

    add-int/lit8 v1, v1, 0x1

    mul-int/2addr v1, v3

    int-to-float v1, v1

    add-float v17, v22, v1

    move-object/from16 v1, p1

    move v3, v4

    move v4, v5

    move/from16 v5, v17

    move v7, v6

    move-object v6, v14

    invoke-virtual/range {v1 .. v6}, Landroid/graphics/Canvas;->drawRect(FFFFLandroid/graphics/Paint;)V

    goto :goto_25c

    :cond_255
    move/from16 v7, v21

    goto :goto_25c

    :cond_258
    move/from16 v7, v21

    move/from16 v12, v23

    :goto_25c
    const/4 v6, 0x0

    :goto_25d
    iget v5, v11, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v4, v11, Lcom/etherealnymph/courseflow/Palette;->line:I

    iget v3, v11, Lcom/etherealnymph/courseflow/Palette;->faint:I

    if-ge v6, v12, :cond_420

    .line 208
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rowHeight:I

    mul-int/2addr v1, v6

    int-to-float v1, v1

    add-float v17, v22, v1

    .line 209
    rem-int/lit8 v1, v6, 0x2

    const/4 v2, 0x1

    if-ne v1, v2, :cond_29c

    if-eqz v9, :cond_275

    const/16 v1, 0x24

    goto :goto_277

    :cond_275
    const/16 v1, 0x46

    .line 210
    :goto_277
    invoke-static {v5, v1}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v1

    invoke-virtual {v14, v1}, Landroid/graphics/Paint;->setColor(I)V

    const/4 v2, 0x0

    int-to-float v5, v7

    .line 211
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rowHeight:I

    int-to-float v1, v1

    add-float v19, v17, v1

    move-object/from16 v1, p1

    move/from16 v20, v8

    const v8, 0x3f333333    # 0.7f

    move/from16 v24, v3

    move/from16 v3, v17

    move v8, v4

    move v4, v5

    move/from16 v5, v19

    move/from16 v23, v12

    move v12, v6

    move-object v6, v14

    invoke-virtual/range {v1 .. v6}, Landroid/graphics/Canvas;->drawRect(FFFFLandroid/graphics/Paint;)V

    goto :goto_2a4

    :cond_29c
    move/from16 v24, v3

    move/from16 v20, v8

    move/from16 v23, v12

    move v8, v4

    move v12, v6

    .line 213
    :goto_2a4
    invoke-virtual {v14, v8}, Landroid/graphics/Paint;->setColor(I)V

    if-eqz v9, :cond_2ac

    const/16 v1, 0x87

    goto :goto_2ae

    :cond_2ac
    const/16 v1, 0xbe

    .line 214
    :goto_2ae
    invoke-virtual {v14, v1}, Landroid/graphics/Paint;->setAlpha(I)V

    .line 215
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v2, v1

    int-to-float v4, v7

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v1

    const v3, 0x3f333333    # 0.7f

    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/4 v3, 0x1

    invoke-static {v3, v1}, Ljava/lang/Math;->max(II)I

    move-result v1

    int-to-float v1, v1

    add-float v5, v17, v1

    move-object/from16 v1, p1

    move/from16 v3, v17

    move-object v6, v14

    invoke-virtual/range {v1 .. v6}, Landroid/graphics/Canvas;->drawRect(FFFFLandroid/graphics/Paint;)V

    const/16 v1, 0xff

    .line 216
    invoke-virtual {v14, v1}, Landroid/graphics/Paint;->setAlpha(I)V

    .line 217
    iget-object v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->size()I

    move-result v1

    if-ge v12, v1, :cond_413

    .line 218
    iget-object v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1, v12}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    .line 219
    iget v2, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedSlot:I

    if-ne v12, v2, :cond_2ef

    const/4 v4, 0x1

    goto :goto_2f0

    :cond_2ef
    const/4 v4, 0x0

    :goto_2f0
    if-eqz v4, :cond_345

    .line 221
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v2

    const/high16 v3, 0x40800000    # 4.0f

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    int-to-float v2, v2

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v5

    invoke-static {v5, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    int-to-float v5, v5

    add-float v5, v17, v5

    iget v6, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    .line 222
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v8

    invoke-static {v8, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    sub-int/2addr v6, v8

    int-to-float v6, v6

    iget v8, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rowHeight:I

    int-to-float v8, v8

    add-float v8, v17, v8

    move/from16 v21, v7

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v7

    invoke-static {v7, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    int-to-float v3, v7

    sub-float/2addr v8, v3

    .line 221
    invoke-virtual {v13, v2, v5, v6, v8}, Landroid/graphics/RectF;->set(FFFF)V

    .line 223
    iget v2, v11, Lcom/etherealnymph/courseflow/Palette;->accentSoft:I

    invoke-virtual {v14, v2}, Landroid/graphics/Paint;->setColor(I)V

    .line 224
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v2

    const/high16 v3, 0x41000000    # 8.0f

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    int-to-float v2, v2

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v5

    invoke-static {v5, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    int-to-float v3, v3

    invoke-virtual {v10, v13, v2, v3, v14}, Landroid/graphics/Canvas;->drawRoundRect(Landroid/graphics/RectF;FFLandroid/graphics/Paint;)V

    goto :goto_347

    :cond_345
    move/from16 v21, v7

    .line 226
    :goto_347
    sget-object v2, Landroid/graphics/Paint$Align;->CENTER:Landroid/graphics/Paint$Align;

    invoke-virtual {v15, v2}, Landroid/graphics/Paint;->setTextAlign(Landroid/graphics/Paint$Align;)V

    .line 227
    sget-object v2, Lcom/etherealnymph/courseflow/Ui;->MEDIUM:Landroid/graphics/Typeface;

    invoke-virtual {v15, v2}, Landroid/graphics/Paint;->setTypeface(Landroid/graphics/Typeface;)Landroid/graphics/Typeface;

    .line 228
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v2

    const v3, 0x410ccccd    # 8.8f

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    int-to-float v2, v2

    invoke-virtual {v15, v2}, Landroid/graphics/Paint;->setTextSize(F)V

    iget v2, v11, Lcom/etherealnymph/courseflow/Palette;->sub:I

    if-eqz v4, :cond_367

    move/from16 v3, v20

    goto :goto_368

    :cond_367
    move v3, v2

    .line 229
    :goto_368
    invoke-virtual {v15, v3}, Landroid/graphics/Paint;->setColor(I)V

    add-int/lit8 v6, v12, 0x1

    .line 230
    invoke-static {v6}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v3

    iget v5, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v5, v5

    const/high16 v6, 0x40000000    # 2.0f

    div-float/2addr v5, v6

    .line 231
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v6

    const/high16 v7, 0x41600000    # 14.0f

    invoke-static {v6, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    int-to-float v6, v6

    add-float v6, v17, v6

    .line 230
    invoke-virtual {v10, v3, v5, v6, v15}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    .line 232
    sget-object v3, Lcom/etherealnymph/courseflow/Ui;->REGULAR:Landroid/graphics/Typeface;

    invoke-virtual {v15, v3}, Landroid/graphics/Paint;->setTypeface(Landroid/graphics/Typeface;)Landroid/graphics/Typeface;

    .line 233
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v3

    const/high16 v6, 0x41100000    # 9.0f

    invoke-static {v3, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    int-to-float v3, v3

    invoke-virtual {v15, v3}, Landroid/graphics/Paint;->setTextSize(F)V

    if-eqz v4, :cond_39f

    move/from16 v3, v20

    goto :goto_3a1

    :cond_39f
    move/from16 v3, v24

    .line 234
    :goto_3a1
    invoke-virtual {v15, v3}, Landroid/graphics/Paint;->setColor(I)V

    .line 235
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v3

    const-string v5, ""

    if-eqz v3, :cond_3b1

    move-object v3, v5

    const/4 v7, 0x0

    goto :goto_3bc

    :cond_3b1
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    const/4 v7, 0x0

    invoke-virtual {v3, v7}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Segment;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    .line 236
    :goto_3bc
    iget-object v8, v1, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v8}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v8

    if-eqz v8, :cond_3c5

    goto :goto_3d5

    :cond_3c5
    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->size()I

    move-result v5

    const/4 v8, 0x1

    sub-int/2addr v5, v8

    invoke-virtual {v1, v5}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Segment;

    iget-object v5, v1, Lcom/etherealnymph/courseflow/Store$Segment;->end:Ljava/lang/String;

    .line 237
    :goto_3d5
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v1, v1

    const/high16 v8, 0x40000000    # 2.0f

    div-float/2addr v1, v8

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v8

    const/high16 v6, 0x41d80000    # 27.0f

    invoke-static {v8, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    int-to-float v6, v6

    add-float v6, v17, v6

    invoke-virtual {v10, v3, v1, v6, v15}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    if-eqz v4, :cond_3f0

    move/from16 v1, v20

    goto :goto_3f9

    :cond_3f0
    const v1, 0x3eb33333    # 0.35f

    move/from16 v6, v24

    .line 238
    invoke-static {v1, v6, v2}, Lcom/etherealnymph/courseflow/Palette;->blend(FII)I

    move-result v1

    :goto_3f9
    invoke-virtual {v15, v1}, Landroid/graphics/Paint;->setColor(I)V

    .line 239
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v1, v1

    const/high16 v2, 0x40000000    # 2.0f

    div-float/2addr v1, v2

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v2

    const/high16 v3, 0x421c0000    # 39.0f

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    int-to-float v2, v2

    add-float v2, v17, v2

    invoke-virtual {v10, v5, v1, v2, v15}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    goto :goto_416

    :cond_413
    move/from16 v21, v7

    const/4 v7, 0x0

    :goto_416
    add-int/lit8 v6, v12, 0x1

    move/from16 v8, v20

    move/from16 v7, v21

    move/from16 v12, v23

    goto/16 :goto_25d

    :cond_420
    move v6, v3

    move v8, v4

    move/from16 v21, v7

    move/from16 v23, v12

    .line 242
    invoke-virtual {v14, v8}, Landroid/graphics/Paint;->setColor(I)V

    .line 243
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v2, v1

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v3

    const v4, 0x3f333333    # 0.7f

    invoke-static {v3, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/4 v4, 0x1

    invoke-static {v4, v3}, Ljava/lang/Math;->max(II)I

    move-result v3

    add-int/2addr v3, v1

    int-to-float v4, v3

    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rowHeight:I

    mul-int v1, v1, v23

    int-to-float v1, v1

    add-float v7, v22, v1

    move-object/from16 v1, p1

    move/from16 v3, v22

    move v8, v5

    move v5, v7

    move v7, v6

    move-object v6, v14

    invoke-virtual/range {v1 .. v6}, Landroid/graphics/Canvas;->drawRect(FFFFLandroid/graphics/Paint;)V

    .line 246
    iget-object v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->hits:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v2

    :goto_456
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_5ab

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;

    .line 247
    iget-object v4, v3, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->rect:Landroid/graphics/RectF;

    invoke-virtual {v4}, Landroid/graphics/RectF;->isEmpty()Z

    move-result v4

    if-nez v4, :cond_595

    .line 291
    iget-object v4, v3, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget v4, v4, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    .line 292
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v5

    const/high16 v6, 0x40400000    # 3.0f

    invoke-static {v5, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    .line 293
    iget-object v6, v3, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->rect:Landroid/graphics/RectF;

    iget v11, v6, Landroid/graphics/RectF;->left:F

    iget v12, v6, Landroid/graphics/RectF;->top:F

    move-object/from16 v16, v2

    iget v2, v6, Landroid/graphics/RectF;->right:F

    iget v0, v6, Landroid/graphics/RectF;->bottom:F

    .line 294
    invoke-virtual {v13, v11, v12, v2, v0}, Landroid/graphics/RectF;->set(FFFF)V

    if-eqz v9, :cond_48d

    const v2, 0x3e99999a    # 0.3f

    goto :goto_490

    :cond_48d
    const v2, 0x3e23d70a    # 0.16f

    .line 295
    :goto_490
    invoke-static {v2, v4, v8}, Lcom/etherealnymph/courseflow/Palette;->blend(FII)I

    move-result v2

    invoke-virtual {v14, v2}, Landroid/graphics/Paint;->setColor(I)V

    .line 296
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v2

    move/from16 v17, v8

    const/high16 v8, 0x40e00000    # 7.0f

    invoke-static {v2, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    int-to-float v2, v2

    move/from16 v24, v7

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v7

    invoke-static {v7, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    int-to-float v7, v7

    invoke-virtual {v10, v13, v2, v7, v14}, Landroid/graphics/Canvas;->drawRoundRect(Landroid/graphics/RectF;FFLandroid/graphics/Paint;)V

    if-eqz v9, :cond_4b7

    const/16 v2, 0xa0

    goto :goto_4b9

    :cond_4b7
    const/16 v2, 0x6e

    .line 297
    :goto_4b9
    invoke-static {v4, v2}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v2

    invoke-virtual {v14, v2}, Landroid/graphics/Paint;->setColor(I)V

    .line 298
    sget-object v2, Landroid/graphics/Paint$Style;->STROKE:Landroid/graphics/Paint$Style;

    invoke-virtual {v14, v2}, Landroid/graphics/Paint;->setStyle(Landroid/graphics/Paint$Style;)V

    .line 299
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v2

    const v7, 0x3f4ccccd    # 0.8f

    invoke-static {v2, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/4 v7, 0x1

    invoke-static {v7, v2}, Ljava/lang/Math;->max(II)I

    move-result v2

    int-to-float v2, v2

    invoke-virtual {v14, v2}, Landroid/graphics/Paint;->setStrokeWidth(F)V

    .line 300
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v2

    const/high16 v8, 0x40e00000    # 7.0f

    invoke-static {v2, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    int-to-float v2, v2

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v7

    invoke-static {v7, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    int-to-float v7, v7

    invoke-virtual {v10, v13, v2, v7, v14}, Landroid/graphics/Canvas;->drawRoundRect(Landroid/graphics/RectF;FFLandroid/graphics/Paint;)V

    .line 301
    sget-object v2, Landroid/graphics/Paint$Style;->FILL:Landroid/graphics/Paint$Style;

    invoke-virtual {v14, v2}, Landroid/graphics/Paint;->setStyle(Landroid/graphics/Paint$Style;)V

    .line 303
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v2

    const/high16 v7, 0x40800000    # 4.0f

    invoke-static {v2, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    int-to-float v2, v2

    add-float/2addr v2, v12

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v8

    const v7, 0x40333333    # 2.8f

    invoke-static {v8, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    int-to-float v7, v7

    add-float/2addr v7, v11

    .line 304
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v8

    move/from16 v18, v9

    const/high16 v9, 0x40800000    # 4.0f

    invoke-static {v8, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    int-to-float v8, v8

    sub-float/2addr v0, v8

    .line 303
    invoke-virtual {v13, v11, v2, v7, v0}, Landroid/graphics/RectF;->set(FFFF)V

    .line 305
    invoke-virtual {v14, v4}, Landroid/graphics/Paint;->setColor(I)V

    .line 306
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    const/high16 v2, 0x40000000    # 2.0f

    invoke-static {v0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    int-to-float v0, v0

    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v4

    invoke-static {v4, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    int-to-float v2, v4

    invoke-virtual {v10, v13, v0, v2, v14}, Landroid/graphics/Canvas;->drawRoundRect(Landroid/graphics/RectF;FFLandroid/graphics/Paint;)V

    .line 308
    invoke-virtual/range {p1 .. p1}, Landroid/graphics/Canvas;->save()I

    .line 309
    invoke-virtual {v10, v6}, Landroid/graphics/Canvas;->clipRect(Landroid/graphics/RectF;)Z

    int-to-float v0, v5

    add-float/2addr v11, v0

    add-float/2addr v12, v0

    .line 310
    invoke-virtual {v10, v11, v12}, Landroid/graphics/Canvas;->translate(FF)V

    .line 311
    invoke-virtual {v6}, Landroid/graphics/RectF;->height()F

    move-result v0

    mul-int/lit8 v2, v5, 0x2

    int-to-float v2, v2

    sub-float/2addr v0, v2

    .line 312
    iget-object v2, v3, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->title:Landroid/text/StaticLayout;

    const/4 v4, 0x0

    if-eqz v2, :cond_561

    .line 313
    invoke-virtual {v2, v10}, Landroid/text/Layout;->draw(Landroid/graphics/Canvas;)V

    .line 314
    iget-object v2, v3, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->title:Landroid/text/StaticLayout;

    invoke-virtual {v2}, Landroid/text/Layout;->getHeight()I

    move-result v2

    add-int/2addr v2, v5

    int-to-float v2, v2

    .line 315
    invoke-virtual {v10, v4, v2}, Landroid/graphics/Canvas;->translate(FF)V

    sub-float/2addr v0, v2

    .line 318
    :cond_561
    iget-object v2, v3, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->location:Landroid/text/StaticLayout;

    if-eqz v2, :cond_57f

    invoke-virtual {v2}, Landroid/text/Layout;->getHeight()I

    move-result v2

    int-to-float v2, v2

    cmpg-float v2, v2, v0

    if-gtz v2, :cond_57f

    .line 319
    iget-object v2, v3, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->location:Landroid/text/StaticLayout;

    invoke-virtual {v2, v10}, Landroid/text/Layout;->draw(Landroid/graphics/Canvas;)V

    .line 320
    iget-object v2, v3, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->location:Landroid/text/StaticLayout;

    invoke-virtual {v2}, Landroid/text/Layout;->getHeight()I

    move-result v2

    add-int/2addr v2, v5

    int-to-float v2, v2

    .line 321
    invoke-virtual {v10, v4, v2}, Landroid/graphics/Canvas;->translate(FF)V

    sub-float/2addr v0, v2

    .line 324
    :cond_57f
    iget-object v2, v3, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->teacher:Landroid/text/StaticLayout;

    if-eqz v2, :cond_591

    invoke-virtual {v2}, Landroid/text/Layout;->getHeight()I

    move-result v2

    int-to-float v2, v2

    cmpg-float v0, v2, v0

    if-gtz v0, :cond_591

    iget-object v0, v3, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->teacher:Landroid/text/StaticLayout;

    invoke-virtual {v0, v10}, Landroid/text/Layout;->draw(Landroid/graphics/Canvas;)V

    .line 325
    :cond_591
    invoke-virtual/range {p1 .. p1}, Landroid/graphics/Canvas;->restore()V

    goto :goto_59f

    :cond_595
    move-object/from16 v16, v2

    move/from16 v24, v7

    move/from16 v17, v8

    move/from16 v18, v9

    const/high16 v9, 0x40800000    # 4.0f

    :goto_59f
    move-object/from16 v0, p0

    move-object/from16 v2, v16

    move/from16 v8, v17

    move/from16 v9, v18

    move/from16 v7, v24

    goto/16 :goto_456

    :cond_5ab
    move/from16 v24, v7

    .line 250
    invoke-virtual {v1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_5ee

    .line 251
    sget-object v0, Landroid/graphics/Paint$Align;->CENTER:Landroid/graphics/Paint$Align;

    invoke-virtual {v15, v0}, Landroid/graphics/Paint;->setTextAlign(Landroid/graphics/Paint$Align;)V

    .line 252
    sget-object v0, Lcom/etherealnymph/courseflow/Ui;->REGULAR:Landroid/graphics/Typeface;

    invoke-virtual {v15, v0}, Landroid/graphics/Paint;->setTypeface(Landroid/graphics/Typeface;)Landroid/graphics/Typeface;

    .line 253
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    const/high16 v1, 0x41400000    # 12.0f

    invoke-static {v0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    int-to-float v0, v0

    invoke-virtual {v15, v0}, Landroid/graphics/Paint;->setTextSize(F)V

    move/from16 v0, v24

    .line 254
    invoke-virtual {v15, v0}, Landroid/graphics/Paint;->setColor(I)V

    move-object/from16 v0, p0

    .line 255
    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v2, v1

    sub-int v8, v21, v1

    int-to-float v1, v8

    const/high16 v3, 0x40000000    # 2.0f

    div-float/2addr v1, v3

    add-float/2addr v1, v2

    .line 256
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    const/high16 v2, 0x42380000    # 46.0f

    invoke-static {v0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    int-to-float v0, v0

    add-float v11, v22, v0

    const-string v0, "\u8fd9\u4e00\u5468\u8fd8\u6ca1\u6709\u8bfe\u7a0b"

    .line 255
    invoke-virtual {v10, v0, v1, v11, v15}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    :cond_5ee
    return-void
.end method

.method protected final onMeasure(II)V
    .registers 16

    .line 135
    invoke-static {p1}, Landroid/view/View$MeasureSpec;->getSize(I)I

    move-result p1

    if-nez p1, :cond_10

    .line 136
    invoke-virtual {p0}, Landroid/view/View;->getResources()Landroid/content/res/Resources;

    move-result-object p1

    invoke-virtual {p1}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object p1

    iget p1, p1, Landroid/util/DisplayMetrics;->widthPixels:I

    .line 137
    :cond_10
    iget p2, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    sub-int p2, p1, p2

    int-to-float p2, p2

    const/high16 v0, 0x40e00000    # 7.0f

    div-float/2addr p2, v0

    iput p2, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->columnWidth:F

    .line 138
    iget p2, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->layoutWidth:I

    if-eq p2, p1, :cond_c7

    .line 139
    iput p1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->layoutWidth:I

    .line 275
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object p2

    const/high16 v0, 0x40000000    # 2.0f

    invoke-static {p2, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p2

    .line 276
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    const/high16 v1, 0x40400000    # 3.0f

    invoke-static {v0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    .line 277
    iget-object v1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->hits:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_3a
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_c7

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;

    .line 278
    iget v3, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->columnWidth:F

    int-to-float v4, p2

    sub-float v5, v3, v4

    iget v6, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->stackSize:I

    int-to-float v6, v6

    div-float/2addr v5, v6

    .line 279
    iget v6, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v6, v6

    iget v7, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->column:I

    int-to-float v7, v7

    mul-float/2addr v7, v3

    add-float/2addr v7, v6

    add-float/2addr v7, v4

    iget v3, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->stack:I

    int-to-float v3, v3

    mul-float/2addr v3, v5

    add-float/2addr v3, v7

    add-float/2addr v5, v3

    sub-float/2addr v5, v4

    .line 281
    iget-object v4, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->rect:Landroid/graphics/RectF;

    iget v6, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->headerHeight:I

    iget v7, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->startRow:I

    iget v8, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rowHeight:I

    mul-int v9, v7, v8

    add-int/2addr v9, v6

    add-int/2addr v9, p2

    int-to-float v9, v9

    iget v10, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->span:I

    add-int/2addr v7, v10

    mul-int/2addr v7, v8

    add-int/2addr v7, v6

    sub-int/2addr v7, p2

    int-to-float v6, v7

    invoke-virtual {v4, v3, v9, v5, v6}, Landroid/graphics/RectF;->set(FFFF)V

    sub-float/2addr v5, v3

    float-to-int v3, v5

    mul-int/lit8 v4, v0, 0x2

    sub-int/2addr v3, v4

    const/4 v4, 0x1

    .line 283
    invoke-static {v4, v3}, Ljava/lang/Math;->max(II)I

    move-result v3

    .line 284
    iget-object v5, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v6, v5, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    iget v5, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->stackSize:I

    if-le v5, v4, :cond_8b

    const/high16 v4, 0x41100000    # 9.0f

    goto :goto_8d

    :cond_8b
    const/high16 v4, 0x41200000    # 10.0f

    :goto_8d
    move v8, v4

    iget-object v4, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v9, v4, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v10, 0x1

    move-object v5, p0

    move v7, v3

    invoke-direct/range {v5 .. v10}, Lcom/etherealnymph/courseflow/TimetableWeekView;->label(Ljava/lang/String;IFIZ)Landroid/text/StaticLayout;

    move-result-object v5

    iput-object v5, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->title:Landroid/text/StaticLayout;

    .line 285
    iget-object v5, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v6, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->session:Lcom/etherealnymph/courseflow/Store$Session;

    invoke-static {v5, v6}, Lcom/etherealnymph/courseflow/Store;->effectiveLocation(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v6

    const/high16 v11, 0x41080000    # 8.5f

    iget v9, v4, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const/4 v12, 0x0

    const/high16 v8, 0x41080000    # 8.5f

    const/4 v10, 0x0

    move-object v5, p0

    invoke-direct/range {v5 .. v10}, Lcom/etherealnymph/courseflow/TimetableWeekView;->label(Ljava/lang/String;IFIZ)Landroid/text/StaticLayout;

    move-result-object v5

    iput-object v5, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->location:Landroid/text/StaticLayout;

    .line 286
    iget-object v5, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v6, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->session:Lcom/etherealnymph/courseflow/Store$Session;

    invoke-static {v5, v6}, Lcom/etherealnymph/courseflow/Store;->teacherLine(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v6

    iget v9, v4, Lcom/etherealnymph/courseflow/Palette;->ink:I

    move-object v5, p0

    move v8, v11

    move v10, v12

    invoke-direct/range {v5 .. v10}, Lcom/etherealnymph/courseflow/TimetableWeekView;->label(Ljava/lang/String;IFIZ)Landroid/text/StaticLayout;

    move-result-object v3

    iput-object v3, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->teacher:Landroid/text/StaticLayout;

    goto/16 :goto_3a

    .line 142
    :cond_c7
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TimetableWeekView;->slotCount()I

    move-result p2

    .line 143
    iget v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->headerHeight:I

    iget v1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rowHeight:I

    mul-int/2addr p2, v1

    add-int/2addr p2, v0

    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    const/high16 v1, 0x41400000    # 12.0f

    invoke-static {v0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    add-int/2addr v0, p2

    .line 144
    invoke-virtual {p0, p1, v0}, Landroid/view/View;->setMeasuredDimension(II)V

    return-void
.end method

.method public final onTouchEvent(Landroid/view/MotionEvent;)Z
    .registers 10

    .line 330
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getActionMasked()I

    move-result v0

    const/4 v1, 0x0

    const/4 v2, 0x1

    if-eqz v0, :cond_107

    if-eq v0, v2, :cond_3c

    const/4 v1, 0x2

    if-eq v0, v1, :cond_18

    const/4 v1, 0x3

    if-eq v0, v1, :cond_15

    .line 352
    invoke-super {p0, p1}, Landroid/view/View;->onTouchEvent(Landroid/view/MotionEvent;)Z

    move-result p0

    return p0

    .line 349
    :cond_15
    iput-boolean v2, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->moved:Z

    return v2

    .line 337
    :cond_18
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getX()F

    move-result v0

    iget v1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->downX:F

    sub-float/2addr v0, v1

    invoke-static {v0}, Ljava/lang/Math;->abs(F)F

    move-result v0

    iget v1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->touchSlop:I

    int-to-float v1, v1

    cmpl-float v0, v0, v1

    if-gtz v0, :cond_39

    .line 338
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getY()F

    move-result p1

    iget v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->downY:F

    sub-float/2addr p1, v0

    invoke-static {p1}, Ljava/lang/Math;->abs(F)F

    move-result p1

    cmpl-float p1, p1, v1

    if-lez p1, :cond_3b

    .line 339
    :cond_39
    iput-boolean v2, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->moved:Z

    :cond_3b
    return v2

    .line 343
    :cond_3c
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->moved:Z

    if-nez v0, :cond_106

    .line 344
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getX()F

    move-result v0

    invoke-virtual {p1}, Landroid/view/MotionEvent;->getY()F

    move-result p1

    .line 356
    iget v3, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->headerHeight:I

    int-to-float v3, v3

    cmpg-float v4, p1, v3

    const/4 v5, 0x7

    if-gez v4, :cond_71

    .line 357
    iget p1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float p1, p1

    cmpl-float v3, v0, p1

    if-ltz v3, :cond_106

    sub-float/2addr v0, p1

    .line 358
    iget p1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->columnWidth:F

    div-float/2addr v0, p1

    float-to-int p1, v0

    add-int/2addr p1, v2

    if-ge p1, v2, :cond_60

    move p1, v2

    :cond_60
    if-le p1, v5, :cond_63

    goto :goto_64

    :cond_63
    move v5, p1

    .line 361
    :goto_64
    iget p1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedDay:I

    if-ne p1, v5, :cond_69

    goto :goto_6a

    :cond_69
    move v1, v5

    :goto_6a
    iput v1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedDay:I

    .line 362
    invoke-virtual {p0}, Landroid/view/View;->invalidate()V

    goto/16 :goto_106

    .line 366
    :cond_71
    iget v4, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v4, v4

    cmpg-float v4, v0, v4

    const/4 v6, -0x1

    if-gez v4, :cond_94

    sub-float/2addr p1, v3

    .line 367
    iget v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rowHeight:I

    int-to-float v0, v0

    div-float/2addr p1, v0

    float-to-int p1, p1

    if-ltz p1, :cond_106

    .line 368
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TimetableWeekView;->slotCount()I

    move-result v0

    if-ge p1, v0, :cond_106

    .line 369
    iget v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedSlot:I

    if-ne v0, p1, :cond_8c

    goto :goto_8d

    :cond_8c
    move v6, p1

    :goto_8d
    iput v6, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedSlot:I

    .line 370
    invoke-virtual {p0}, Landroid/view/View;->invalidate()V

    goto/16 :goto_106

    .line 374
    :cond_94
    iget-object v3, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->hits:Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v3

    :cond_9a
    invoke-interface {v3}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    if-eqz v4, :cond_d4

    invoke-interface {v3}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;

    .line 375
    iget-object v7, v4, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->rect:Landroid/graphics/RectF;

    invoke-virtual {v7, v0, p1}, Landroid/graphics/RectF;->contains(FF)Z

    move-result v7

    if-eqz v7, :cond_9a

    .line 376
    iget-object p1, v4, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->date:Ljava/time/LocalDate;

    invoke-virtual {p1}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object p1

    invoke-virtual {p1}, Ljava/time/DayOfWeek;->getValue()I

    move-result p1

    iput p1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedDay:I

    .line 377
    iget p1, v4, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->startRow:I

    iput p1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedSlot:I

    .line 378
    invoke-virtual {p0}, Landroid/view/View;->invalidate()V

    .line 400
    invoke-super {p0}, Landroid/view/View;->performClick()Z

    .line 380
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->listener:Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

    if-eqz p0, :cond_106

    iget-object p1, v4, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v0, v4, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->date:Ljava/time/LocalDate;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;->f$0:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    check-cast p0, Lcom/etherealnymph/courseflow/ScheduleScreen;

    invoke-static {p0, p1, v0}, Lcom/etherealnymph/courseflow/ScheduleScreen;->$r8$lambda$MPvGt7iLw5abt9d11q6SnOCPchU(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Store$Course;Ljava/time/LocalDate;)V

    goto :goto_106

    .line 384
    :cond_d4
    iget v3, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->gutter:I

    int-to-float v3, v3

    sub-float/2addr v0, v3

    iget v3, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->columnWidth:F

    div-float/2addr v0, v3

    float-to-int v0, v0

    add-int/2addr v0, v2

    .line 385
    iget v3, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->headerHeight:I

    int-to-float v3, v3

    sub-float/2addr p1, v3

    iget v3, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->rowHeight:I

    int-to-float v3, v3

    div-float/2addr p1, v3

    float-to-int p1, p1

    if-lt v0, v2, :cond_106

    if-gt v0, v5, :cond_106

    if-ltz p1, :cond_106

    .line 386
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TimetableWeekView;->slotCount()I

    move-result v3

    if-ge p1, v3, :cond_106

    .line 387
    iget v3, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedDay:I

    if-ne v3, v0, :cond_ff

    iget v3, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedSlot:I

    if-ne v3, p1, :cond_ff

    .line 388
    iput v1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedDay:I

    .line 389
    iput v6, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedSlot:I

    goto :goto_103

    .line 391
    :cond_ff
    iput v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedDay:I

    .line 392
    iput p1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedSlot:I

    .line 394
    :goto_103
    invoke-virtual {p0}, Landroid/view/View;->invalidate()V

    :cond_106
    :goto_106
    return v2

    .line 332
    :cond_107
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getX()F

    move-result v0

    iput v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->downX:F

    .line 333
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getY()F

    move-result p1

    iput p1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->downY:F

    .line 334
    iput-boolean v1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->moved:Z

    return v2
.end method

.method public final performClick()Z
    .registers 1

    .line 400
    invoke-super {p0}, Landroid/view/View;->performClick()Z

    const/4 p0, 0x1

    return p0
.end method

.method public final setData(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/time/LocalDate;ILcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;)V
    .registers 16

    .line 72
    iput-object p1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 73
    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->weekMonday:Ljava/time/LocalDate;

    .line 74
    iput p3, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->weekNumber:I

    .line 75
    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->listener:Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

    const/4 p1, 0x0

    .line 76
    iput p1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedDay:I

    .line 77
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object p3

    move p4, p1

    :goto_10
    const/4 v0, 0x7

    if-ge p4, v0, :cond_25

    int-to-long v0, p4

    .line 79
    invoke-virtual {p2, v0, v1}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v0

    invoke-virtual {v0, p3}, Ljava/time/LocalDate;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_22

    add-int/lit8 v0, p4, 0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedDay:I

    :cond_22
    add-int/lit8 p4, p4, 0x1

    goto :goto_10

    :cond_25
    const/4 p2, -0x1

    .line 81
    iput p2, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->selectedSlot:I

    .line 92
    iget-object p3, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->hits:Ljava/util/ArrayList;

    invoke-virtual {p3}, Ljava/util/ArrayList;->clear()V

    .line 93
    iget-object p4, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez p4, :cond_33

    goto/16 :goto_141

    .line 94
    :cond_33
    iget-object p4, p4, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast p4, Ljava/lang/String;

    invoke-static {p4}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object p4

    if-nez p4, :cond_3f

    goto/16 :goto_141

    :cond_3f
    const/4 v1, 0x1

    move v2, v1

    :goto_41
    if-gt v2, v0, :cond_b5

    .line 97
    iget-object v3, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->weekMonday:Ljava/time/LocalDate;

    int-to-long v4, v2

    const-wide/16 v6, 0x1

    sub-long/2addr v4, v6

    invoke-virtual {v3, v4, v5}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v3

    .line 98
    iget-object v4, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v4, Ljava/util/ArrayList;

    invoke-virtual {v4}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v4

    :cond_57
    invoke-interface {v4}, Ljava/util/Iterator;->hasNext()Z

    move-result v5

    if-eqz v5, :cond_b2

    invoke-interface {v4}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/etherealnymph/courseflow/Store$Course;

    .line 99
    iget-object v6, v5, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v6}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v6

    :goto_69
    invoke-interface {v6}, Ljava/util/Iterator;->hasNext()Z

    move-result v7

    if-eqz v7, :cond_57

    invoke-interface {v6}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Lcom/etherealnymph/courseflow/Store$Session;

    .line 100
    invoke-static {v7, v3, p4}, Lcom/etherealnymph/courseflow/Store;->occursOn(Lcom/etherealnymph/courseflow/Store$Session;Ljava/time/LocalDate;Ljava/time/LocalDate;)Z

    move-result v8

    if-nez v8, :cond_7c

    goto :goto_69

    .line 101
    :cond_7c
    iget-object v8, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v9, v7, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-static {v8, v9}, Lcom/etherealnymph/courseflow/Store;->slotIndex(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)I

    move-result v8

    if-gez v8, :cond_87

    goto :goto_69

    .line 103
    :cond_87
    iget-object v9, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    invoke-static {v9, v7}, Lcom/etherealnymph/courseflow/Store;->sessionEndIndex(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)I

    move-result v9

    if-ge v9, v8, :cond_90

    move v9, v8

    .line 105
    :cond_90
    new-instance v10, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;

    invoke-direct {v10}, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;-><init>()V

    .line 106
    iput-object v5, v10, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->course:Lcom/etherealnymph/courseflow/Store$Course;

    .line 107
    iput-object v7, v10, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->session:Lcom/etherealnymph/courseflow/Store$Session;

    .line 108
    iput-object v3, v10, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->date:Ljava/time/LocalDate;

    .line 109
    iput v8, v10, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->startRow:I

    sub-int/2addr v9, v8

    add-int/2addr v9, v1

    .line 110
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TimetableWeekView;->slotCount()I

    move-result v7

    sub-int/2addr v7, v8

    invoke-static {v9, v7}, Ljava/lang/Math;->min(II)I

    move-result v7

    iput v7, v10, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->span:I

    add-int/lit8 v7, v2, -0x1

    .line 111
    iput v7, v10, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->column:I

    .line 112
    invoke-virtual {p3, v10}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_69

    :cond_b2
    add-int/lit8 v2, v2, 0x1

    goto :goto_41

    .line 116
    :cond_b5
    new-instance p4, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;

    const/4 v0, 0x2

    invoke-direct {p4, v0}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;-><init>(I)V

    invoke-static {p4}, Ljava/util/Comparator;->comparingInt(Ljava/util/function/ToIntFunction;)Ljava/util/Comparator;

    move-result-object p4

    new-instance v0, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;

    const/4 v2, 0x3

    invoke-direct {v0, v2}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;-><init>(I)V

    .line 117
    invoke-interface {p4, v0}, Ljava/util/Comparator;->thenComparingInt(Ljava/util/function/ToIntFunction;)Ljava/util/Comparator;

    move-result-object p4

    .line 116
    invoke-virtual {p3, p4}, Ljava/util/ArrayList;->sort(Ljava/util/Comparator;)V

    .line 118
    :goto_cc
    invoke-virtual {p3}, Ljava/util/ArrayList;->size()I

    move-result p4

    if-ge p1, p4, :cond_117

    .line 119
    invoke-virtual {p3, p1}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object p4

    check-cast p4, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;

    add-int/lit8 v0, p1, 0x1

    .line 121
    :goto_da
    invoke-virtual {p3}, Ljava/util/ArrayList;->size()I

    move-result v2

    if-ge v0, v2, :cond_fb

    invoke-virtual {p3, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;

    iget v2, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->column:I

    iget v3, p4, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->column:I

    if-ne v2, v3, :cond_fb

    .line 122
    invoke-virtual {p3, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;

    iget v2, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->startRow:I

    iget v3, p4, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->startRow:I

    if-ne v2, v3, :cond_fb

    add-int/lit8 v0, v0, 0x1

    goto :goto_da

    :cond_fb
    move p4, p1

    :goto_fc
    if-ge p4, v0, :cond_115

    .line 124
    invoke-virtual {p3, p4}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;

    sub-int v3, p4, p1

    iput v3, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->stack:I

    .line 125
    invoke-virtual {p3, p4}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;

    sub-int v3, v0, p1

    iput v3, v2, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->stackSize:I

    add-int/lit8 p4, p4, 0x1

    goto :goto_fc

    :cond_115
    move p1, v0

    goto :goto_cc

    .line 129
    :cond_117
    iput p2, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->layoutWidth:I

    .line 130
    iget p1, p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->weekNumber:I

    invoke-static {p1, v1}, Ljava/lang/Math;->max(II)I

    move-result p1

    invoke-virtual {p3}, Ljava/util/ArrayList;->size()I

    move-result p2

    new-instance p3, Ljava/lang/StringBuilder;

    const-string p4, "\u7b2c "

    invoke-direct {p3, p4}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p3, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p1, " \u5468\u8bfe\u8868\uff0c\u5171 "

    invoke-virtual {p3, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p3, p2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p1, " \u8282\u8bfe"

    invoke-virtual {p3, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p0, p1}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 83
    :goto_141
    invoke-virtual {p0}, Landroid/view/View;->requestLayout()V

    .line 84
    invoke-virtual {p0}, Landroid/view/View;->invalidate()V

    return-void
.end method
