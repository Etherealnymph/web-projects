.class abstract Lcom/etherealnymph/dimtap/DisplayOptions;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field private static final SCALES:[F

.field private static final WIDTHS:[I


# direct methods
.method static constructor <clinit>()V
    .registers 4

    const/16 v0, 0x1e0

    const/16 v1, 0x2d0

    const/4 v2, 0x0

    const/16 v3, 0x168

    .line 21
    filled-new-array {v2, v3, v0, v1}, [I

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/dimtap/DisplayOptions;->WIDTHS:[I

    const/4 v0, 0x4

    new-array v0, v0, [F

    .line 22
    fill-array-data v0, :array_16

    sput-object v0, Lcom/etherealnymph/dimtap/DisplayOptions;->SCALES:[F

    return-void

    :array_16
    .array-data 4
        0x3f800000    # 1.0f
        0x3f666666    # 0.9f
        0x3f933333    # 1.15f
        0x3fa66666    # 1.3f
    .end array-data
.end method

.method static apply(Landroid/app/Activity;)V
    .registers 5

    .line 36
    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v0

    const-string v1, "theme"

    const/4 v2, 0x3

    invoke-static {v0, v1, v2}, Lcom/etherealnymph/dimtap/DisplayOptions;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v0

    .line 37
    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v1

    const/4 v2, 0x4

    const-string v3, "font"

    invoke-static {v1, v3, v2}, Lcom/etherealnymph/dimtap/DisplayOptions;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v1

    if-nez v0, :cond_1b

    if-nez v1, :cond_1b

    return-void

    .line 39
    :cond_1b
    new-instance v2, Landroid/content/res/Configuration;

    invoke-direct {v2}, Landroid/content/res/Configuration;-><init>()V

    if-eqz v0, :cond_2c

    const/4 v3, 0x2

    if-ne v0, v3, :cond_28

    const/16 v0, 0x20

    goto :goto_2a

    :cond_28
    const/16 v0, 0x10

    .line 41
    :goto_2a
    iput v0, v2, Landroid/content/res/Configuration;->uiMode:I

    :cond_2c
    if-eqz v1, :cond_43

    .line 42
    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v0

    .line 43
    invoke-virtual {v0}, Landroid/content/res/Resources;->getConfiguration()Landroid/content/res/Configuration;

    move-result-object v0

    iget v0, v0, Landroid/content/res/Configuration;->fontScale:F

    sget-object v3, Lcom/etherealnymph/dimtap/DisplayOptions;->SCALES:[F

    aget v1, v3, v1

    mul-float/2addr v0, v1

    iput v0, v2, Landroid/content/res/Configuration;->fontScale:F

    .line 44
    :cond_43
    invoke-virtual {p0, v2}, Landroid/view/ContextThemeWrapper;->applyOverrideConfiguration(Landroid/content/res/Configuration;)V

    return-void
.end method

.method private static dp(Landroid/content/Context;I)I
    .registers 2

    int-to-float p1, p1

    .line 53
    invoke-virtual {p0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object p0

    invoke-virtual {p0}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object p0

    iget p0, p0, Landroid/util/DisplayMetrics;->density:F

    mul-float/2addr p1, p0

    invoke-static {p1}, Ljava/lang/Math;->round(F)I

    move-result p0

    return p0
.end method

.method private static option(Landroid/content/Context;Ljava/lang/String;I)I
    .registers 5

    const-string v0, "display"

    const/4 v1, 0x0

    .line 27
    invoke-virtual {p0, v0, v1}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p0

    .line 31
    invoke-interface {p0, p1, v1}, Landroid/content/SharedPreferences;->getInt(Ljava/lang/String;I)I

    move-result p0

    if-ltz p0, :cond_10

    if-ge p0, p2, :cond_10

    move v1, p0

    :cond_10
    return v1
.end method

.method private static row(Landroid/widget/LinearLayout;III)Landroid/widget/Spinner;
    .registers 10

    .line 57
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 58
    new-instance v1, Landroid/widget/TextView;

    invoke-direct {v1, v0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    .line 59
    invoke-virtual {v1, p1}, Landroid/widget/TextView;->setText(I)V

    .line 60
    sget-object v2, Landroid/graphics/Typeface;->DEFAULT_BOLD:Landroid/graphics/Typeface;

    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;)V

    const/high16 v2, 0x41600000    # 14.0f

    .line 61
    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTextSize(F)V

    .line 48
    invoke-virtual {v0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v2

    invoke-virtual {v2}, Landroid/content/res/Resources;->getConfiguration()Landroid/content/res/Configuration;

    move-result-object v2

    iget v2, v2, Landroid/content/res/Configuration;->uiMode:I

    const/16 v3, 0x30

    and-int/2addr v2, v3

    const/16 v4, 0x20

    const/4 v5, 0x0

    if-ne v2, v4, :cond_2a

    const/4 v2, 0x1

    goto :goto_2b

    :cond_2a
    move v2, v5

    :goto_2b
    if-eqz v2, :cond_31

    const v2, -0x6e3401

    goto :goto_34

    :cond_31
    const v2, -0xdda557

    .line 62
    :goto_34
    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTextColor(I)V

    const/16 v2, 0xc

    .line 63
    invoke-static {v0, v2}, Lcom/etherealnymph/dimtap/DisplayOptions;->dp(Landroid/content/Context;I)I

    move-result v2

    invoke-virtual {v1, v5, v2, v5, v5}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 64
    invoke-virtual {p0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 65
    new-instance v2, Landroid/widget/Spinner;

    invoke-direct {v2, v0, v5}, Landroid/widget/Spinner;-><init>(Landroid/content/Context;I)V

    .line 66
    invoke-static {}, Landroid/view/View;->generateViewId()I

    move-result v4

    invoke-virtual {v2, v4}, Landroid/view/View;->setId(I)V

    .line 67
    invoke-virtual {v2}, Landroid/view/View;->getId()I

    move-result v4

    invoke-virtual {v1, v4}, Landroid/view/View;->setLabelFor(I)V

    .line 68
    invoke-virtual {v2, p1}, Landroid/widget/Spinner;->setPromptId(I)V

    const p1, 0x1090008

    .line 69
    invoke-static {v0, p2, p1}, Landroid/widget/ArrayAdapter;->createFromResource(Landroid/content/Context;II)Landroid/widget/ArrayAdapter;

    move-result-object p1

    const p2, 0x1090009

    .line 71
    invoke-virtual {p1, p2}, Landroid/widget/ArrayAdapter;->setDropDownViewResource(I)V

    .line 72
    invoke-virtual {v2, p1}, Landroid/widget/Spinner;->setAdapter(Landroid/widget/SpinnerAdapter;)V

    .line 73
    invoke-virtual {v2, p3}, Landroid/widget/AdapterView;->setSelection(I)V

    .line 74
    invoke-static {v0, v3}, Lcom/etherealnymph/dimtap/DisplayOptions;->dp(Landroid/content/Context;I)I

    move-result p1

    invoke-virtual {v2, p1}, Landroid/view/View;->setMinimumHeight(I)V

    const/4 p1, -0x1

    const/4 p2, -0x2

    .line 75
    invoke-virtual {p0, v2, p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;II)V

    return-object v2
.end method

.method static show(Landroid/app/Activity;)Landroid/app/AlertDialog;
    .registers 12

    .line 80
    new-instance v0, Landroid/app/AlertDialog$Builder;

    const/high16 v1, 0x7f050000

    invoke-direct {v0, p0, v1}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;I)V

    const v1, 0x7f030001

    .line 81
    invoke-virtual {v0, v1}, Landroid/app/AlertDialog$Builder;->setIcon(I)Landroid/app/AlertDialog$Builder;

    .line 82
    invoke-virtual {v0}, Landroid/app/AlertDialog$Builder;->getContext()Landroid/content/Context;

    move-result-object v1

    .line 83
    new-instance v2, Landroid/widget/ScrollView;

    invoke-direct {v2, v1}, Landroid/widget/ScrollView;-><init>(Landroid/content/Context;)V

    .line 84
    new-instance v3, Landroid/widget/LinearLayout;

    invoke-direct {v3, v1}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 v4, 0x1

    .line 85
    invoke-virtual {v3, v4}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const/16 v4, 0x18

    .line 86
    invoke-static {v1, v4}, Lcom/etherealnymph/dimtap/DisplayOptions;->dp(Landroid/content/Context;I)I

    move-result v5

    invoke-static {v1, v4}, Lcom/etherealnymph/dimtap/DisplayOptions;->dp(Landroid/content/Context;I)I

    move-result v4

    const/16 v6, 0x8

    invoke-static {v1, v6}, Lcom/etherealnymph/dimtap/DisplayOptions;->dp(Landroid/content/Context;I)I

    move-result v6

    const/4 v7, 0x0

    invoke-virtual {v3, v5, v7, v4, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 87
    invoke-virtual {v2, v3}, Landroid/widget/ScrollView;->addView(Landroid/view/View;)V

    const-string v4, "theme"

    const/4 v5, 0x3

    .line 89
    invoke-static {p0, v4, v5}, Lcom/etherealnymph/dimtap/DisplayOptions;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v4

    const v5, 0x7f04000b

    const v6, 0x7f010002

    .line 88
    invoke-static {v3, v5, v6, v4}, Lcom/etherealnymph/dimtap/DisplayOptions;->row(Landroid/widget/LinearLayout;III)Landroid/widget/Spinner;

    move-result-object v4

    const-string v5, "font"

    const/4 v6, 0x4

    .line 91
    invoke-static {p0, v5, v6}, Lcom/etherealnymph/dimtap/DisplayOptions;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v5

    const v8, 0x7f04000a

    const/high16 v9, 0x7f010000

    .line 90
    invoke-static {v3, v8, v9, v5}, Lcom/etherealnymph/dimtap/DisplayOptions;->row(Landroid/widget/LinearLayout;III)Landroid/widget/Spinner;

    move-result-object v5

    const-string v8, "width"

    .line 93
    invoke-static {p0, v8, v6}, Lcom/etherealnymph/dimtap/DisplayOptions;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v6

    const v8, 0x7f04000d

    const v9, 0x7f010001

    .line 92
    invoke-static {v3, v8, v9, v6}, Lcom/etherealnymph/dimtap/DisplayOptions;->row(Landroid/widget/LinearLayout;III)Landroid/widget/Spinner;

    move-result-object v6

    .line 94
    new-instance v8, Landroid/widget/TextView;

    invoke-direct {v8, v1}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const v9, 0x7f040008

    .line 95
    invoke-virtual {v8, v9}, Landroid/widget/TextView;->setText(I)V

    const/high16 v9, 0x41500000    # 13.0f

    .line 96
    invoke-virtual {v8, v9}, Landroid/widget/TextView;->setTextSize(F)V

    const/16 v9, 0xa

    .line 97
    invoke-static {v1, v9}, Lcom/etherealnymph/dimtap/DisplayOptions;->dp(Landroid/content/Context;I)I

    move-result v9

    const/4 v10, 0x6

    invoke-static {v1, v10}, Lcom/etherealnymph/dimtap/DisplayOptions;->dp(Landroid/content/Context;I)I

    move-result v1

    invoke-virtual {v8, v7, v9, v7, v1}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 98
    invoke-virtual {v3, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    invoke-static {v3}, Lcom/etherealnymph/AuthorLink;->addTo(Landroid/widget/LinearLayout;)V

    const v1, 0x7f04000c

    .line 99
    invoke-virtual {v0, v1}, Landroid/app/AlertDialog$Builder;->setTitle(I)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    invoke-virtual {v0, v2}, Landroid/app/AlertDialog$Builder;->setView(Landroid/view/View;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    const/high16 v1, 0x1040000

    const/4 v2, 0x0

    .line 100
    invoke-virtual {v0, v1, v2}, Landroid/app/AlertDialog$Builder;->setNegativeButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    new-instance v1, Lcom/etherealnymph/dimtap/DisplayOptions$$ExternalSyntheticLambda0;

    invoke-direct {v1, p0, v4, v5, v6}, Lcom/etherealnymph/dimtap/DisplayOptions$$ExternalSyntheticLambda0;-><init>(Landroid/app/Activity;Landroid/widget/Spinner;Landroid/widget/Spinner;Landroid/widget/Spinner;)V

    const v2, 0x7f040009

    .line 101
    invoke-virtual {v0, v2, v1}, Landroid/app/AlertDialog$Builder;->setPositiveButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    .line 106
    invoke-virtual {v0}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    move-result-object v0

    .line 107
    invoke-static {p0, v0}, Lcom/etherealnymph/dimtap/DisplayOptions;->size(Landroid/app/Activity;Landroid/app/AlertDialog;)V

    return-object v0
.end method

.method static size(Landroid/app/Activity;Landroid/app/AlertDialog;)V
    .registers 6

    .line 112
    invoke-virtual {p1}, Landroid/app/Dialog;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 113
    sget-object v1, Lcom/etherealnymph/dimtap/DisplayOptions;->WIDTHS:[I

    const-string v2, "width"

    const/4 v3, 0x4

    invoke-static {p0, v2, v3}, Lcom/etherealnymph/dimtap/DisplayOptions;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result p0

    aget p0, v1, p0

    if-nez p0, :cond_13

    const/16 p0, 0x1cc

    .line 115
    :cond_13
    invoke-virtual {p1}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object v1

    if-eqz v1, :cond_33

    .line 116
    invoke-virtual {p1}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object p1

    invoke-static {v0, p0}, Lcom/etherealnymph/dimtap/DisplayOptions;->dp(Landroid/content/Context;I)I

    move-result p0

    .line 117
    invoke-virtual {v0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object v0

    iget v0, v0, Landroid/util/DisplayMetrics;->widthPixels:I

    .line 116
    invoke-static {p0, v0}, Ljava/lang/Math;->min(II)I

    move-result p0

    const/4 v0, -0x2

    invoke-virtual {p1, p0, v0}, Landroid/view/Window;->setLayout(II)V

    :cond_33
    return-void
.end method
