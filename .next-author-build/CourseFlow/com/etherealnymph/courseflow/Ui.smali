.class public abstract Lcom/etherealnymph/courseflow/Ui;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field public static final MEDIUM:Landroid/graphics/Typeface;

.field public static final REGULAR:Landroid/graphics/Typeface;


# direct methods
.method static constructor <clinit>()V
    .registers 2

    const-string v0, "sans-serif"

    const/4 v1, 0x0

    .line 31
    invoke-static {v0, v1}, Landroid/graphics/Typeface;->create(Ljava/lang/String;I)Landroid/graphics/Typeface;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/Ui;->REGULAR:Landroid/graphics/Typeface;

    const-string v0, "sans-serif-medium"

    .line 32
    invoke-static {v0, v1}, Landroid/graphics/Typeface;->create(Ljava/lang/String;I)Landroid/graphics/Typeface;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/Ui;->MEDIUM:Landroid/graphics/Typeface;

    const-string v0, "sans-serif-light"

    .line 33
    invoke-static {v0, v1}, Landroid/graphics/Typeface;->create(Ljava/lang/String;I)Landroid/graphics/Typeface;

    return-void
.end method

.method public static bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;
    .registers 3

    .line 128
    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    int-to-float p0, p0

    .line 121
    new-instance p2, Landroid/graphics/drawable/GradientDrawable;

    invoke-direct {p2}, Landroid/graphics/drawable/GradientDrawable;-><init>()V

    .line 122
    invoke-virtual {p2, p1}, Landroid/graphics/drawable/GradientDrawable;->setColor(I)V

    .line 123
    invoke-virtual {p2, p0}, Landroid/graphics/drawable/GradientDrawable;->setCornerRadius(F)V

    return-object p2
.end method

.method public static chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;
    .registers 8

    if-eqz p3, :cond_5

    .line 258
    iget v0, p2, Lcom/etherealnymph/courseflow/Palette;->primary:I

    goto :goto_7

    :cond_5
    iget v0, p2, Lcom/etherealnymph/courseflow/Palette;->sub:I

    :goto_7
    const/high16 v1, 0x41480000    # 12.5f

    invoke-static {p0, p1, v1, v0, p3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    const/16 v0, 0x11

    .line 259
    invoke-virtual {p1, v0}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v0, 0x41500000    # 13.0f

    .line 260
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/high16 v2, 0x41000000    # 8.0f

    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {p1, v1, v3, v0, v2}, Landroid/widget/TextView;->setPadding(IIII)V

    if-eqz p3, :cond_2e

    .line 261
    iget p3, p2, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    goto :goto_30

    :cond_2e
    iget p3, p2, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    :goto_30
    const/high16 v0, 0x41a00000    # 20.0f

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    int-to-float v0, v0

    iget p2, p2, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const/16 v1, 0x1c

    .line 262
    invoke-static {p2, v1}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result p2

    .line 261
    invoke-static {p0, p3, v0, p2}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object p0

    invoke-virtual {p1, p0}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/4 p0, 0x1

    .line 263
    invoke-virtual {p1, p0}, Landroid/view/View;->setClickable(Z)V

    return-object p1
.end method

.method public static column(Landroid/content/Context;)Landroid/widget/LinearLayout;
    .registers 2

    .line 164
    new-instance v0, Landroid/widget/LinearLayout;

    invoke-direct {v0, p0}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 p0, 0x1

    .line 165
    invoke-virtual {v0, p0}, Landroid/widget/LinearLayout;->setOrientation(I)V

    return-object v0
.end method

.method public static dangerButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;
    .registers 9

    .line 240
    iget v0, p2, Lcom/etherealnymph/courseflow/Palette;->danger:I

    const/high16 v1, 0x41600000    # 14.0f

    const/4 v2, 0x1

    invoke-static {p0, p1, v1, v0, v2}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    const/16 v0, 0x11

    .line 241
    invoke-virtual {p1, v0}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v0, 0x42380000    # 46.0f

    .line 242
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-virtual {p1, v0}, Landroid/widget/TextView;->setMinHeight(I)V

    .line 243
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    const/high16 v3, 0x41400000    # 12.0f

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {p1, v0, v4, v5, v3}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 244
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    int-to-float v0, v0

    iget v1, p2, Lcom/etherealnymph/courseflow/Palette;->danger:I

    const/16 v3, 0x1c

    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v1

    iget p2, p2, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    invoke-static {p0, p2, v0, v1}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object p0

    invoke-virtual {p1, p0}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 245
    invoke-virtual {p1, v2}, Landroid/view/View;->setClickable(Z)V

    return-object p1
.end method

.method public static dp(Landroid/content/Context;F)I
    .registers 3

    .line 41
    invoke-virtual {p0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object p0

    invoke-virtual {p0}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object p0

    const/4 v0, 0x1

    .line 40
    invoke-static {v0, p1, p0}, Landroid/util/TypedValue;->applyDimension(IFLandroid/util/DisplayMetrics;)F

    move-result p0

    invoke-static {p0}, Ljava/lang/Math;->round(F)I

    move-result p0

    return p0
.end method

.method public static emptyState(Lcom/etherealnymph/courseflow/MainActivity;ILjava/lang/String;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/LinearLayout;
    .registers 11

    .line 369
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    const/4 v1, 0x1

    .line 370
    invoke-virtual {v0, v1}, Landroid/widget/LinearLayout;->setGravity(I)V

    const/high16 v2, 0x41a00000    # 20.0f

    .line 371
    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/high16 v4, 0x42080000    # 34.0f

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v0, v3, v5, v2, v4}, Landroid/view/View;->setPadding(IIII)V

    .line 372
    new-instance v2, Landroid/widget/FrameLayout;

    invoke-direct {v2, p0}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    .line 373
    iget v3, p4, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    const/high16 v4, 0x41e00000    # 28.0f

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    int-to-float v4, v4

    invoke-static {p0, v3, v4}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v3

    invoke-virtual {v2, v3}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 374
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v4, 0x42600000    # 56.0f

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-direct {v3, v5, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v2, v3}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    const/16 v3, 0x1a

    .line 375
    iget v4, p4, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-static {p0, p1, v3, v4}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object p1

    .line 376
    new-instance v3, Landroid/widget/FrameLayout$LayoutParams;

    const/high16 v4, 0x41d00000    # 26.0f

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-direct {v3, v5, v4}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    const/16 v4, 0x11

    .line 377
    iput v4, v3, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 378
    invoke-virtual {v2, p1, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 379
    invoke-virtual {v0, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 p1, 0x41700000    # 15.0f

    .line 380
    iget v2, p4, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-static {p0, p2, p1, v2, v1}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    .line 381
    invoke-virtual {p1, v4}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 p2, 0x41600000    # 14.0f

    .line 382
    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p2

    const/4 v1, 0x0

    invoke-virtual {p1, v1, p2, v1, v1}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 383
    invoke-virtual {v0, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 p1, 0x41480000    # 12.5f

    .line 384
    iget p2, p4, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {p0, p3, p1, p2, v1}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    .line 385
    invoke-virtual {p1, v4}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 p2, 0x41900000    # 18.0f

    .line 386
    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p3

    const/high16 p4, 0x40e00000    # 7.0f

    invoke-static {p0, p4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p4

    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    invoke-virtual {p1, p3, p4, p0, v1}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 387
    invoke-virtual {v0, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    return-object v0
.end method

.method public static eyebrow(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;
    .registers 5

    .line 99
    iget p2, p2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/4 v0, 0x1

    const/high16 v1, 0x41200000    # 10.0f

    invoke-static {p0, p1, v1, p2, v0}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p0

    const p1, 0x3e428f5c    # 0.19f

    .line 100
    invoke-virtual {p0, p1}, Landroid/widget/TextView;->setLetterSpacing(F)V

    return-object p0
.end method

.method public static icon(Landroid/content/Context;III)Landroid/widget/ImageView;
    .registers 5

    .line 186
    new-instance v0, Landroid/widget/ImageView;

    invoke-direct {v0, p0}, Landroid/widget/ImageView;-><init>(Landroid/content/Context;)V

    .line 187
    invoke-virtual {v0, p1}, Landroid/widget/ImageView;->setImageResource(I)V

    .line 188
    invoke-virtual {v0, p3}, Landroid/widget/ImageView;->setColorFilter(I)V

    .line 189
    sget-object p1, Landroid/widget/ImageView$ScaleType;->CENTER_INSIDE:Landroid/widget/ImageView$ScaleType;

    invoke-virtual {v0, p1}, Landroid/widget/ImageView;->setScaleType(Landroid/widget/ImageView$ScaleType;)V

    .line 190
    new-instance p1, Landroid/widget/LinearLayout$LayoutParams;

    int-to-float p2, p2

    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p3

    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    invoke-direct {p1, p3, p0}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v0, p1}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    return-object v0
.end method

.method public static iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;
    .registers 9

    .line 196
    new-instance v0, Landroid/widget/ImageView;

    invoke-direct {v0, p0}, Landroid/widget/ImageView;-><init>(Landroid/content/Context;)V

    .line 197
    invoke-virtual {v0, p1}, Landroid/widget/ImageView;->setImageResource(I)V

    .line 198
    invoke-virtual {v0, p2}, Landroid/widget/ImageView;->setColorFilter(I)V

    .line 199
    sget-object p1, Landroid/widget/ImageView$ScaleType;->CENTER_INSIDE:Landroid/widget/ImageView$ScaleType;

    invoke-virtual {v0, p1}, Landroid/widget/ImageView;->setScaleType(Landroid/widget/ImageView$ScaleType;)V

    const/high16 p1, 0x41200000    # 10.0f

    .line 200
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p1

    invoke-virtual {v0, v1, v2, v3, p1}, Landroid/view/View;->setPadding(IIII)V

    .line 201
    new-instance p1, Landroid/widget/LinearLayout$LayoutParams;

    const/16 v1, 0x28

    int-to-float v1, v1

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-direct {p1, v2, v1}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v0, p1}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    if-eqz p4, :cond_3d

    .line 202
    iget p1, p3, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    goto :goto_3e

    :cond_3d
    const/4 p1, 0x0

    :goto_3e
    const/high16 p3, 0x41500000    # 13.0f

    .line 203
    invoke-static {p0, p3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p3

    int-to-float p3, p3

    const/16 p4, 0x1a

    invoke-static {p2, p4}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result p2

    .line 202
    invoke-static {p0, p1, p3, p2}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object p0

    invoke-virtual {v0, p0}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/4 p0, 0x1

    .line 204
    invoke-virtual {v0, p0}, Landroid/view/View;->setClickable(Z)V

    .line 205
    invoke-virtual {v0, p0}, Landroid/view/View;->setFocusable(Z)V

    return-object v0
.end method

.method public static input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;
    .registers 6

    .line 286
    new-instance v0, Landroid/widget/EditText;

    invoke-direct {v0, p0}, Landroid/widget/EditText;-><init>(Landroid/content/Context;)V

    .line 287
    invoke-virtual {v0, p1}, Landroid/widget/TextView;->setHint(Ljava/lang/CharSequence;)V

    .line 288
    iget p1, p2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-virtual {v0, p1}, Landroid/widget/TextView;->setHintTextColor(I)V

    .line 289
    iget p1, p2, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-virtual {v0, p1}, Landroid/widget/TextView;->setTextColor(I)V

    const/4 p1, 0x2

    const/high16 v1, 0x41700000    # 15.0f

    .line 290
    invoke-virtual {v0, p1, v1}, Landroid/widget/TextView;->setTextSize(IF)V

    .line 291
    sget-object p1, Lcom/etherealnymph/courseflow/Ui;->REGULAR:Landroid/graphics/Typeface;

    invoke-virtual {v0, p1}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;)V

    .line 292
    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Ui;->inputBackground(Landroid/content/Context;Lcom/etherealnymph/courseflow/Palette;)Landroid/graphics/drawable/StateListDrawable;

    move-result-object p1

    invoke-virtual {v0, p1}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 p1, 0x41600000    # 14.0f

    .line 293
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p2

    const/high16 v1, 0x41400000    # 12.0f

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p1

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-virtual {v0, p2, v2, p1, v1}, Landroid/view/View;->setPadding(IIII)V

    const/4 p1, 0x0

    .line 294
    invoke-virtual {v0, p1}, Landroid/widget/TextView;->setIncludeFontPadding(Z)V

    const/high16 p1, 0x42400000    # 48.0f

    .line 295
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    invoke-virtual {v0, p0}, Landroid/widget/TextView;->setMinHeight(I)V

    const/4 p0, 0x1

    .line 303
    invoke-virtual {v0, p0}, Landroid/widget/TextView;->setSingleLine(Z)V

    const/16 p0, 0x4001

    .line 304
    invoke-virtual {v0, p0}, Landroid/widget/TextView;->setInputType(I)V

    const/4 p0, 0x5

    .line 305
    invoke-virtual {v0, p0}, Landroid/widget/TextView;->setImeOptions(I)V

    return-object v0
.end method

.method public static inputBackground(Landroid/content/Context;Lcom/etherealnymph/courseflow/Palette;)Landroid/graphics/drawable/StateListDrawable;
    .registers 8

    .line 277
    new-instance v0, Landroid/graphics/drawable/StateListDrawable;

    invoke-direct {v0}, Landroid/graphics/drawable/StateListDrawable;-><init>()V

    const v1, 0x101009c

    .line 278
    filled-new-array {v1}, [I

    move-result-object v1

    iget v2, p1, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    .line 279
    iget v3, p1, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const/high16 v4, 0x3fc00000    # 1.5f

    const/high16 v5, 0x41600000    # 14.0f

    invoke-static {p0, v2, v3, v4, v5}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v2

    .line 278
    invoke-virtual {v0, v1, v2}, Landroid/graphics/drawable/StateListDrawable;->addState([ILandroid/graphics/drawable/Drawable;)V

    const/4 v1, 0x0

    new-array v1, v1, [I

    const/high16 v2, 0x3f800000    # 1.0f

    .line 281
    iget v3, p1, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    iget p1, p1, Lcom/etherealnymph/courseflow/Palette;->line:I

    invoke-static {p0, v3, p1, v2, v5}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object p0

    .line 280
    invoke-virtual {v0, v1, p0}, Landroid/graphics/drawable/StateListDrawable;->addState([ILandroid/graphics/drawable/Drawable;)V

    return-object v0
.end method

.method public static passwordInput(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;
    .registers 3

    .line 317
    invoke-static {p0, p1, p2}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object p0

    const/16 p1, 0x81

    .line 318
    invoke-virtual {p0, p1}, Landroid/widget/TextView;->setInputType(I)V

    const/4 p1, 0x1

    .line 319
    invoke-virtual {p0, p1}, Landroid/widget/TextView;->setSingleLine(Z)V

    const/4 p1, 0x6

    .line 320
    invoke-virtual {p0, p1}, Landroid/widget/TextView;->setImeOptions(I)V

    return-object p0
.end method

.method public static pill(Landroid/content/Context;Ljava/lang/String;ILcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;
    .registers 8

    const/high16 v0, 0x41380000    # 11.5f

    const/4 v1, 0x1

    .line 250
    invoke-static {p0, p1, v0, p2, v1}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    const/16 v0, 0x11

    .line 251
    invoke-virtual {p1, v0}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v0, 0x41100000    # 9.0f

    .line 252
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/high16 v2, 0x40800000    # 4.0f

    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {p1, v1, v3, v0, v2}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 253
    iget v0, p3, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget-boolean p3, p3, Lcom/etherealnymph/courseflow/Palette;->dark:Z

    if-eqz p3, :cond_2d

    const p3, 0x3e4ccccd    # 0.2f

    goto :goto_30

    :cond_2d
    const p3, 0x3df5c28f    # 0.12f

    :goto_30
    invoke-static {p3, p2, v0}, Lcom/etherealnymph/courseflow/Palette;->blend(FII)I

    move-result p2

    const/high16 p3, 0x41a00000    # 20.0f

    invoke-static {p0, p3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p3

    int-to-float p3, p3

    invoke-static {p0, p2, p3}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object p0

    invoke-virtual {p1, p0}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    return-object p1
.end method

.method public static pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;
    .registers 4

    .line 144
    invoke-static {p0, p1, p2}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object p0

    .line 140
    new-instance p1, Landroid/graphics/drawable/RippleDrawable;

    invoke-static {p3}, Landroid/content/res/ColorStateList;->valueOf(I)Landroid/content/res/ColorStateList;

    move-result-object p2

    const/4 p3, 0x0

    invoke-direct {p1, p2, p0, p3}, Landroid/graphics/drawable/RippleDrawable;-><init>(Landroid/content/res/ColorStateList;Landroid/graphics/drawable/Drawable;Landroid/graphics/drawable/Drawable;)V

    return-object p1
.end method

.method public static primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;
    .registers 8

    .line 219
    iget v0, p2, Lcom/etherealnymph/courseflow/Palette;->onPrimary:I

    const/high16 v1, 0x41700000    # 15.0f

    const/4 v2, 0x1

    invoke-static {p0, p1, v1, v0, v2}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    const/16 v0, 0x11

    .line 220
    invoke-virtual {p1, v0}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v0, 0x42480000    # 50.0f

    .line 221
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-virtual {p1, v0}, Landroid/widget/TextView;->setMinHeight(I)V

    const/high16 v0, 0x41900000    # 18.0f

    .line 222
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/high16 v3, 0x41600000    # 14.0f

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {p1, v1, v4, v0, v3}, Landroid/widget/TextView;->setPadding(IIII)V

    const/high16 v0, 0x41800000    # 16.0f

    .line 223
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    int-to-float v0, v0

    iget v1, p2, Lcom/etherealnymph/courseflow/Palette;->onPrimary:I

    const/16 v3, 0x2a

    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v1

    iget p2, p2, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-static {p0, p2, v0, v1}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object p0

    invoke-virtual {p1, p0}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 224
    invoke-virtual {p1, v2}, Landroid/view/View;->setClickable(Z)V

    .line 225
    invoke-virtual {p1, v2}, Landroid/view/View;->setFocusable(Z)V

    return-object p1
.end method

.method public static row(Landroid/content/Context;)Landroid/widget/LinearLayout;
    .registers 2

    .line 157
    new-instance v0, Landroid/widget/LinearLayout;

    invoke-direct {v0, p0}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 p0, 0x0

    .line 158
    invoke-virtual {v0, p0}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const/16 p0, 0x10

    .line 159
    invoke-virtual {v0, p0}, Landroid/widget/LinearLayout;->setGravity(I)V

    return-object v0
.end method

.method public static screenScroll(Lcom/etherealnymph/courseflow/MainActivity;)Landroid/widget/ScrollView;
    .registers 2

    .line 392
    new-instance v0, Landroid/widget/ScrollView;

    invoke-direct {v0, p0}, Landroid/widget/ScrollView;-><init>(Landroid/content/Context;)V

    const/4 p0, 0x1

    .line 393
    invoke-virtual {v0, p0}, Landroid/widget/ScrollView;->setFillViewport(Z)V

    const/4 p0, 0x0

    .line 394
    invoke-virtual {v0, p0}, Landroid/view/ViewGroup;->setClipToPadding(Z)V

    .line 395
    invoke-virtual {v0, p0}, Landroid/view/View;->setVerticalScrollBarEnabled(Z)V

    .line 396
    invoke-virtual {v0, p0}, Landroid/view/View;->setBackgroundColor(I)V

    return-object v0
.end method

.method public static searchBar(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/LinearLayout;
    .registers 9

    .line 325
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    .line 326
    iget v1, p2, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    iget v2, p2, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v3, 0x3f800000    # 1.0f

    const/high16 v4, 0x41700000    # 15.0f

    invoke-static {p0, v1, v2, v3, v4}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v1

    invoke-virtual {v0, v1}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v1, 0x41500000    # 13.0f

    .line 327
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/4 v2, 0x0

    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v5, 0x41000000    # 8.0f

    invoke-static {p0, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {v0, v1, v4, v5, v2}, Landroid/view/View;->setPadding(IIII)V

    const/high16 v1, 0x42380000    # 46.0f

    .line 328
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {v0, v2}, Landroid/view/View;->setMinimumHeight(I)V

    const v2, 0x7f03001b

    const/16 v4, 0x12

    .line 329
    iget v5, p2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {p0, v2, v4, v5}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v2

    .line 330
    invoke-virtual {v0, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 331
    new-instance v2, Landroid/widget/EditText;

    invoke-direct {v2, p0}, Landroid/widget/EditText;-><init>(Landroid/content/Context;)V

    .line 332
    invoke-virtual {v2, p1}, Landroid/widget/TextView;->setHint(Ljava/lang/CharSequence;)V

    .line 333
    invoke-virtual {v2, v5}, Landroid/widget/TextView;->setHintTextColor(I)V

    .line 334
    iget p1, p2, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-virtual {v2, p1}, Landroid/widget/TextView;->setTextColor(I)V

    const/4 p1, 0x2

    const/high16 p2, 0x41600000    # 14.0f

    .line 335
    invoke-virtual {v2, p1, p2}, Landroid/widget/TextView;->setTextSize(IF)V

    const/4 p1, 0x0

    .line 336
    invoke-virtual {v2, p1}, Landroid/view/View;->setBackgroundColor(I)V

    const/4 p2, 0x1

    .line 337
    invoke-virtual {v2, p2}, Landroid/widget/TextView;->setSingleLine(Z)V

    const/high16 p2, 0x41100000    # 9.0f

    .line 338
    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p2

    invoke-virtual {v2, v4, p1, p2, p1}, Landroid/view/View;->setPadding(IIII)V

    const/4 p2, 0x3

    .line 339
    invoke-virtual {v2, p2}, Landroid/widget/TextView;->setImeOptions(I)V

    .line 340
    new-instance p2, Landroid/widget/LinearLayout$LayoutParams;

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    invoke-direct {p2, p1, p0, v3}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 341
    invoke-virtual {v2, p2}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 342
    invoke-virtual {v0, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 343
    invoke-virtual {v0, v2}, Landroid/view/View;->setTag(Ljava/lang/Object;)V

    return-object v0
.end method

.method public static secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;
    .registers 9

    .line 230
    iget v0, p2, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/high16 v1, 0x41600000    # 14.0f

    const/4 v2, 0x1

    invoke-static {p0, p1, v1, v0, v2}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    const/16 v0, 0x11

    .line 231
    invoke-virtual {p1, v0}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v0, 0x42380000    # 46.0f

    .line 232
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-virtual {p1, v0}, Landroid/widget/TextView;->setMinHeight(I)V

    .line 233
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    const/high16 v3, 0x41400000    # 12.0f

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {p1, v0, v4, v5, v3}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 234
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    int-to-float v0, v0

    iget v1, p2, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/16 v3, 0x16

    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v1

    iget p2, p2, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    invoke-static {p0, p2, v0, v1}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object p0

    invoke-virtual {p1, p0}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 235
    invoke-virtual {p1, v2}, Landroid/view/View;->setClickable(Z)V

    return-object p1
.end method

.method public static section(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;
    .registers 5

    .line 105
    iget p2, p2, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const/4 v0, 0x1

    const/high16 v1, 0x41400000    # 12.0f

    invoke-static {p0, p1, v1, p2, v0}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p0

    const p1, 0x3da3d70a    # 0.08f

    .line 106
    invoke-virtual {p0, p1}, Landroid/widget/TextView;->setLetterSpacing(F)V

    return-object p0
.end method

.method public static setChipSelected(Landroid/widget/TextView;ZLcom/etherealnymph/courseflow/Palette;)V
    .registers 6

    if-eqz p1, :cond_5

    .line 268
    iget v0, p2, Lcom/etherealnymph/courseflow/Palette;->primary:I

    goto :goto_7

    :cond_5
    iget v0, p2, Lcom/etherealnymph/courseflow/Palette;->sub:I

    :goto_7
    invoke-virtual {p0, v0}, Landroid/widget/TextView;->setTextColor(I)V

    if-eqz p1, :cond_f

    .line 269
    sget-object v0, Lcom/etherealnymph/courseflow/Ui;->MEDIUM:Landroid/graphics/Typeface;

    goto :goto_11

    :cond_f
    sget-object v0, Lcom/etherealnymph/courseflow/Ui;->REGULAR:Landroid/graphics/Typeface;

    :goto_11
    invoke-virtual {p0, v0}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;)V

    .line 270
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    if-eqz p1, :cond_1d

    iget p1, p2, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    goto :goto_1f

    :cond_1d
    iget p1, p2, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    .line 271
    :goto_1f
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v1

    const/high16 v2, 0x41a00000    # 20.0f

    invoke-static {v1, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    int-to-float v1, v1

    iget p2, p2, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const/16 v2, 0x1c

    invoke-static {p2, v2}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result p2

    .line 270
    invoke-static {v0, p1, v1, p2}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object p1

    invoke-virtual {p0, p1}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    return-void
.end method

.method public static spacer(Lcom/etherealnymph/courseflow/MainActivity;I)Landroid/view/View;
    .registers 4

    .line 68
    new-instance v0, Landroid/view/View;

    invoke-direct {v0, p0}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 69
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    int-to-float p1, p1

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    const/4 p1, 0x1

    invoke-direct {v1, p1, p0}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    return-object v0
.end method

.method public static stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;
    .registers 6

    .line 132
    new-instance v0, Landroid/graphics/drawable/GradientDrawable;

    invoke-direct {v0}, Landroid/graphics/drawable/GradientDrawable;-><init>()V

    .line 133
    invoke-virtual {v0, p1}, Landroid/graphics/drawable/GradientDrawable;->setColor(I)V

    .line 134
    invoke-static {p0, p3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p1

    const/4 p3, 0x1

    invoke-static {p3, p1}, Ljava/lang/Math;->max(II)I

    move-result p1

    invoke-virtual {v0, p1, p2}, Landroid/graphics/drawable/GradientDrawable;->setStroke(II)V

    .line 135
    invoke-static {p0, p4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    int-to-float p0, p0

    invoke-virtual {v0, p0}, Landroid/graphics/drawable/GradientDrawable;->setCornerRadius(F)V

    return-object v0
.end method

.method public static text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;
    .registers 6

    .line 82
    new-instance v0, Landroid/widget/TextView;

    invoke-direct {v0, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    .line 83
    invoke-virtual {v0, p1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const/4 p1, 0x2

    .line 84
    invoke-virtual {v0, p1, p2}, Landroid/widget/TextView;->setTextSize(IF)V

    .line 85
    invoke-virtual {v0, p3}, Landroid/widget/TextView;->setTextColor(I)V

    if-eqz p4, :cond_14

    .line 86
    sget-object p1, Lcom/etherealnymph/courseflow/Ui;->MEDIUM:Landroid/graphics/Typeface;

    goto :goto_16

    :cond_14
    sget-object p1, Lcom/etherealnymph/courseflow/Ui;->REGULAR:Landroid/graphics/Typeface;

    :goto_16
    invoke-virtual {v0, p1}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;)V

    const/4 p1, 0x0

    .line 87
    invoke-virtual {v0, p1}, Landroid/widget/TextView;->setIncludeFontPadding(Z)V

    const/high16 p1, 0x40400000    # 3.0f

    .line 88
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    int-to-float p0, p0

    const/high16 p1, 0x3f800000    # 1.0f

    invoke-virtual {v0, p0, p1}, Landroid/widget/TextView;->setLineSpacing(FF)V

    return-object v0
.end method

.method public static textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;
    .registers 8

    const/high16 v0, 0x41500000    # 13.0f

    const/4 v1, 0x1

    .line 210
    invoke-static {p0, p1, v0, p2, v1}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    const/16 v0, 0x11

    .line 211
    invoke-virtual {p1, v0}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v0, 0x41400000    # 12.0f

    .line 212
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/high16 v3, 0x41100000    # 9.0f

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {p1, v2, v4, v0, v3}, Landroid/widget/TextView;->setPadding(IIII)V

    const/high16 v0, 0x41200000    # 10.0f

    .line 213
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    int-to-float v0, v0

    const/16 v2, 0x1a

    invoke-static {p2, v2}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result p2

    const/4 v2, 0x0

    invoke-static {p0, v2, v0, p2}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object p0

    invoke-virtual {p1, p0}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 214
    invoke-virtual {p1, v1}, Landroid/view/View;->setClickable(Z)V

    return-object p1
.end method

.method public static toast(Landroid/content/Context;Ljava/lang/String;)V
    .registers 3

    const/4 v0, 0x0

    .line 407
    invoke-static {p0, p1, v0}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object p0

    invoke-virtual {p0}, Landroid/widget/Toast;->show()V

    return-void
.end method
