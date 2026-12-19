.class public final Lcom/etherealnymph/courseflow/Sheet;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field private final activity:Landroid/app/Activity;

.field private final content:Landroid/widget/LinearLayout;

.field private final dialog:Landroid/app/Dialog;

.field private final footer:Landroid/widget/LinearLayout;

.field private final p:Lcom/etherealnymph/courseflow/Palette;


# direct methods
.method public static synthetic $r8$lambda$6j-aoSYtk4puH408juXwoRRJDbs(Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 3

    .line 115
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->dialog:Landroid/app/Dialog;

    .line 115
    invoke-virtual {p0}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object p0

    if-eqz p0, :cond_d

    const/4 v0, -0x1

    const/4 v1, -0x2

    .line 117
    invoke-virtual {p0, v0, v1}, Landroid/view/Window;->setLayout(II)V

    :cond_d
    return-void
.end method

.method public static synthetic $r8$lambda$pJ7281frrCRouDiKTm86IOxbWv4(Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 1

    .line 75
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->dialog:Landroid/app/Dialog;

    .line 75
    invoke-virtual {p0}, Landroid/app/Dialog;->dismiss()V

    return-void
.end method

.method public constructor <init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V
    .registers 21

    move-object/from16 v0, p0

    move-object/from16 v1, p1

    move-object/from16 v2, p2

    .line 31
    invoke-direct/range {p0 .. p0}, Ljava/lang/Object;-><init>()V

    .line 32
    iput-object v1, v0, Lcom/etherealnymph/courseflow/Sheet;->activity:Landroid/app/Activity;

    .line 33
    iput-object v2, v0, Lcom/etherealnymph/courseflow/Sheet;->p:Lcom/etherealnymph/courseflow/Palette;

    .line 34
    new-instance v3, Landroid/app/Dialog;

    invoke-direct {v3, v1}, Landroid/app/Dialog;-><init>(Landroid/content/Context;)V

    iput-object v3, v0, Lcom/etherealnymph/courseflow/Sheet;->dialog:Landroid/app/Dialog;

    const/4 v4, 0x1

    .line 35
    invoke-virtual {v3, v4}, Landroid/app/Dialog;->requestWindowFeature(I)Z

    .line 37
    new-instance v5, Landroid/widget/FrameLayout;

    invoke-direct {v5, v1}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    const/4 v6, 0x0

    .line 38
    invoke-virtual {v5, v6}, Landroid/view/View;->setBackgroundColor(I)V

    const/high16 v7, 0x41200000    # 10.0f

    .line 39
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    const/high16 v9, 0x41c00000    # 24.0f

    .line 40
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-virtual {v5, v8, v9, v8, v8}, Landroid/view/View;->setPadding(IIII)V

    .line 42
    new-instance v8, Landroid/widget/LinearLayout;

    invoke-direct {v8, v1}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    .line 43
    invoke-virtual {v8, v4}, Landroid/widget/LinearLayout;->setOrientation(I)V

    .line 44
    iget v9, v2, Lcom/etherealnymph/courseflow/Palette;->surface:I

    const/high16 v10, 0x41d00000    # 26.0f

    invoke-static {v1, v9, v10}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v9

    invoke-virtual {v8, v9}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v9, 0x41900000    # 18.0f

    .line 45
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    int-to-float v9, v9

    invoke-virtual {v8, v9}, Landroid/view/View;->setElevation(F)V

    .line 46
    invoke-virtual {v8, v4}, Landroid/view/View;->setClipToOutline(Z)V

    .line 47
    new-instance v9, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v10, -0x1

    const/4 v11, -0x2

    invoke-direct {v9, v10, v11}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v5, v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 50
    new-instance v9, Landroid/view/View;

    invoke-direct {v9, v1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 51
    iget v12, v2, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/16 v13, 0x24

    invoke-static {v12, v13}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v13

    const/high16 v14, 0x40000000    # 2.0f

    invoke-static {v1, v13, v14}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v13

    invoke-virtual {v9, v13}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 52
    new-instance v13, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v14, 0x42100000    # 36.0f

    invoke-static {v1, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    const/high16 v15, 0x40800000    # 4.0f

    invoke-static {v1, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-direct {v13, v14, v15}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 53
    iput v4, v13, Landroid/widget/LinearLayout$LayoutParams;->gravity:I

    .line 54
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    iput v14, v13, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 55
    invoke-virtual {v8, v9, v13}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 57
    new-instance v9, Landroid/widget/LinearLayout;

    invoke-direct {v9, v1}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    .line 58
    invoke-virtual {v9, v6}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const/16 v13, 0x30

    .line 59
    invoke-virtual {v9, v13}, Landroid/widget/LinearLayout;->setGravity(I)V

    const/high16 v13, 0x41a00000    # 20.0f

    .line 60
    invoke-static {v1, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    const/high16 v15, 0x41600000    # 14.0f

    invoke-static {v1, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    const/high16 v10, 0x41400000    # 12.0f

    .line 61
    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    .line 60
    invoke-virtual {v9, v14, v15, v11, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 63
    new-instance v6, Landroid/widget/LinearLayout;

    invoke-direct {v6, v1}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    .line 64
    invoke-virtual {v6, v4}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const-string v11, ""

    if-nez p3, :cond_c0

    move-object v14, v11

    goto :goto_c2

    :cond_c0
    move-object/from16 v14, p3

    .line 65
    :goto_c2
    invoke-static {v1, v14, v13, v12, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v12

    .line 66
    invoke-virtual {v6, v12}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    if-nez p4, :cond_cc

    goto :goto_ce

    :cond_cc
    move-object/from16 v11, p4

    .line 67
    :goto_ce
    iget v12, v2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/4 v14, 0x0

    invoke-static {v1, v11, v10, v12, v14}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v10

    const/high16 v11, 0x40a00000    # 5.0f

    .line 68
    invoke-static {v1, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-virtual {v10, v14, v11, v14, v14}, Landroid/widget/TextView;->setPadding(IIII)V

    if-eqz p4, :cond_e9

    .line 69
    invoke-virtual/range {p4 .. p4}, Ljava/lang/String;->isEmpty()Z

    move-result v11

    if-eqz v11, :cond_e7

    goto :goto_e9

    :cond_e7
    const/4 v11, 0x0

    goto :goto_eb

    :cond_e9
    :goto_e9
    const/16 v11, 0x8

    :goto_eb
    invoke-virtual {v10, v11}, Landroid/view/View;->setVisibility(I)V

    .line 70
    invoke-virtual {v6, v10}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 71
    new-instance v10, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v11, 0x3f800000    # 1.0f

    const/4 v14, 0x0

    const/4 v15, -0x2

    invoke-direct {v10, v14, v15, v11}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v9, v6, v10}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v6, 0x7f03000c

    .line 73
    invoke-static {v1, v6, v12, v2, v14}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v2

    const-string v6, "\u5173\u95ed"

    .line 74
    invoke-virtual {v2, v6}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 75
    new-instance v6, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;

    const/4 v10, 0x6

    invoke-direct {v6, v0, v10}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {v2, v6}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 76
    invoke-virtual {v9, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 77
    invoke-virtual {v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 79
    new-instance v2, Lcom/etherealnymph/courseflow/Sheet$MaxScrollView;

    invoke-direct {v2, v1}, Lcom/etherealnymph/courseflow/Sheet$MaxScrollView;-><init>(Landroid/content/Context;)V

    .line 80
    invoke-virtual {v2, v14}, Landroid/view/View;->setVerticalScrollBarEnabled(Z)V

    .line 81
    invoke-virtual {v2, v14}, Landroid/view/ViewGroup;->setClipToPadding(Z)V

    .line 82
    invoke-virtual {v2, v14}, Landroid/widget/ScrollView;->setFillViewport(Z)V

    .line 83
    new-instance v6, Landroid/widget/LinearLayout;

    invoke-direct {v6, v1}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    iput-object v6, v0, Lcom/etherealnymph/courseflow/Sheet;->content:Landroid/widget/LinearLayout;

    .line 84
    invoke-virtual {v6, v4}, Landroid/widget/LinearLayout;->setOrientation(I)V

    .line 85
    invoke-static {v1, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v1, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    const/high16 v11, 0x41000000    # 8.0f

    invoke-static {v1, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-virtual {v6, v9, v14, v10, v11}, Landroid/view/View;->setPadding(IIII)V

    .line 86
    new-instance v9, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v10, -0x1

    const/4 v11, -0x2

    invoke-direct {v9, v10, v11}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v2, v6, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 88
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v6, v10, v11}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v8, v2, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 91
    new-instance v2, Lcom/etherealnymph/courseflow/Sheet$FooterLayout;

    invoke-direct {v2, v1}, Lcom/etherealnymph/courseflow/Sheet$FooterLayout;-><init>(Landroid/content/Context;)V

    iput-object v2, v0, Lcom/etherealnymph/courseflow/Sheet;->footer:Landroid/widget/LinearLayout;

    .line 92
    invoke-virtual {v2, v4}, Landroid/widget/LinearLayout;->setOrientation(I)V

    .line 93
    invoke-static {v1, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    .line 94
    invoke-static {v1, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v1, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    .line 93
    invoke-virtual {v2, v6, v7, v9, v1}, Landroid/view/View;->setPadding(IIII)V

    .line 95
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v6, -0x1

    const/4 v7, -0x2

    invoke-direct {v1, v6, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v8, v2, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 98
    invoke-virtual {v3, v5}, Landroid/app/Dialog;->setContentView(Landroid/view/View;)V

    .line 99
    invoke-virtual {v3}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object v1

    if-eqz v1, :cond_1b0

    .line 101
    new-instance v2, Landroid/graphics/drawable/ColorDrawable;

    const/4 v5, 0x0

    invoke-direct {v2, v5}, Landroid/graphics/drawable/ColorDrawable;-><init>(I)V

    invoke-virtual {v1, v2}, Landroid/view/Window;->setBackgroundDrawable(Landroid/graphics/drawable/Drawable;)V

    const/16 v2, 0x50

    .line 102
    invoke-virtual {v1, v2}, Landroid/view/Window;->setGravity(I)V

    const v2, 0x3f051eb8    # 0.52f

    .line 103
    invoke-virtual {v1, v2}, Landroid/view/Window;->setDimAmount(F)V

    const/4 v2, 0x2

    .line 104
    invoke-virtual {v1, v2}, Landroid/view/Window;->addFlags(I)V

    const/4 v2, -0x1

    const/4 v5, -0x2

    .line 105
    invoke-virtual {v1, v2, v5}, Landroid/view/Window;->setLayout(II)V

    const/16 v2, 0x10

    .line 107
    invoke-virtual {v1, v2}, Landroid/view/Window;->setSoftInputMode(I)V

    const/high16 v2, 0x7f050000

    .line 108
    invoke-virtual {v1, v2}, Landroid/view/Window;->setWindowAnimations(I)V

    .line 110
    invoke-virtual {v1}, Landroid/view/Window;->getAttributes()Landroid/view/WindowManager$LayoutParams;

    move-result-object v1

    iput v4, v1, Landroid/view/WindowManager$LayoutParams;->layoutInDisplayCutoutMode:I

    .line 114
    :cond_1b0
    new-instance v1, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda1;

    invoke-direct {v1, v0}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/Sheet;)V

    invoke-virtual {v3, v1}, Landroid/app/Dialog;->setOnShowListener(Landroid/content/DialogInterface$OnShowListener;)V

    return-void
.end method

.method public static alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V
    .registers 7

    .line 238
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    const/4 v1, 0x0

    invoke-direct {v0, p0, p1, p2, v1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const/high16 p2, 0x41600000    # 14.0f

    .line 239
    iget v1, p1, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const/4 v2, 0x0

    invoke-static {p0, p3, p2, v1, v2}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p2

    const/high16 p3, 0x40800000    # 4.0f

    .line 240
    invoke-static {p0, p3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p3

    int-to-float p3, p3

    const/high16 v1, 0x3f800000    # 1.0f

    invoke-virtual {p2, p3, v1}, Landroid/widget/TextView;->setLineSpacing(FF)V

    .line 241
    invoke-virtual {v0, p2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string p2, "\u77e5\u9053\u4e86"

    .line 242
    invoke-static {p0, p2, p1}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object p0

    .line 243
    new-instance p1, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;

    invoke-direct {p1, v0, v2}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {p0, p1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 136
    iget-object p1, v0, Lcom/etherealnymph/courseflow/Sheet;->footer:Landroid/widget/LinearLayout;

    .line 244
    invoke-virtual {p1, p0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 245
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V
    .registers 11

    .line 219
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    const/4 v1, 0x0

    invoke-direct {v0, p0, p1, p2, v1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const/high16 p2, 0x41600000    # 14.0f

    .line 220
    iget v1, p1, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const/4 v2, 0x0

    invoke-static {p0, p3, p2, v1, v2}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p2

    const/high16 p3, 0x40800000    # 4.0f

    .line 221
    invoke-static {p0, p3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    int-to-float v1, v1

    const/high16 v3, 0x3f800000    # 1.0f

    invoke-virtual {p2, v1, v3}, Landroid/widget/TextView;->setLineSpacing(FF)V

    .line 222
    invoke-static {p0, p3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p3

    const/high16 v1, 0x41200000    # 10.0f

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-virtual {p2, v2, p3, v2, v1}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 223
    invoke-virtual {v0, p2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string p2, "\u53d6\u6d88"

    .line 224
    invoke-static {p0, p2, p1}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object p2

    .line 225
    new-instance p3, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;

    const/4 v1, 0x7

    invoke-direct {p3, v0, v1}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {p2, p3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    if-eqz p5, :cond_41

    .line 226
    invoke-static {p0, p4, p1}, Lcom/etherealnymph/courseflow/Ui;->dangerButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object p0

    goto :goto_45

    .line 227
    :cond_41
    invoke-static {p0, p4, p1}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object p0

    .line 228
    :goto_45
    new-instance p1, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    invoke-direct {p1, v0, p6, v2}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {p0, p1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 232
    invoke-virtual {v0, p2, p0}, Lcom/etherealnymph/courseflow/Sheet;->actions(Landroid/widget/TextView;Landroid/widget/TextView;)V

    .line 233
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method


# virtual methods
.method public final actions(Landroid/widget/TextView;Landroid/widget/TextView;)V
    .registers 11

    .line 186
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Sheet;->activity:Landroid/app/Activity;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    .line 188
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v3, 0x0

    const/4 v4, -0x2

    const/high16 v5, 0x3f800000    # 1.0f

    invoke-direct {v2, v3, v4, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    const/high16 v6, 0x41000000    # 8.0f

    .line 190
    invoke-static {v0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    iput v7, v2, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 191
    invoke-virtual {v1, p1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 194
    new-instance p1, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {p1, v3, v4, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 196
    invoke-static {v0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    iput v0, p1, Landroid/widget/LinearLayout$LayoutParams;->leftMargin:I

    .line 197
    invoke-virtual {v1, p2, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 199
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->footer:Landroid/widget/LinearLayout;

    invoke-virtual {p0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    return-void
.end method

.method public final add(Landroid/view/View;)V
    .registers 5

    .line 149
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->content:Landroid/widget/LinearLayout;

    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v1, -0x1

    const/4 v2, -0x2

    invoke-direct {v0, v1, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {p0, p1, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    return-void
.end method

.method public final add(Landroid/widget/LinearLayout;Landroid/widget/LinearLayout$LayoutParams;)V
    .registers 3

    .line 154
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->content:Landroid/widget/LinearLayout;

    invoke-virtual {p0, p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    return-void
.end method

.method public final addFooter(Landroid/widget/TextView;)V
    .registers 2

    .line 178
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->footer:Landroid/widget/LinearLayout;

    invoke-virtual {p0, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    return-void
.end method

.method public final addFooter(Landroid/widget/TextView;Landroid/widget/LinearLayout$LayoutParams;)V
    .registers 3

    .line 182
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->footer:Landroid/widget/LinearLayout;

    invoke-virtual {p0, p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    return-void
.end method

.method public final dialog()Landroid/app/Dialog;
    .registers 1

    .line 128
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->dialog:Landroid/app/Dialog;

    return-object p0
.end method

.method public final dismiss()V
    .registers 1

    .line 212
    :try_start_0
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->dialog:Landroid/app/Dialog;

    invoke-virtual {p0}, Landroid/app/Dialog;->dismiss()V
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_5} :catch_5

    :catch_5
    return-void
.end method

.method public final divider()V
    .registers 7

    .line 169
    sget-object v0, Lcom/etherealnymph/courseflow/Ui;->REGULAR:Landroid/graphics/Typeface;

    .line 170
    new-instance v0, Landroid/view/View;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/Sheet;->activity:Landroid/app/Activity;

    invoke-direct {v0, v1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 171
    iget-object v2, p0, Lcom/etherealnymph/courseflow/Sheet;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v2, v2, Lcom/etherealnymph/courseflow/Palette;->line:I

    invoke-virtual {v0, v2}, Landroid/view/View;->setBackgroundColor(I)V

    .line 172
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v3, 0x3f800000    # 1.0f

    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/4 v5, -0x1

    invoke-direct {v2, v5, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v0, v2}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 170
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    .line 171
    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-direct {v2, v5, v3}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v3, 0x41600000    # 14.0f

    .line 172
    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    iput v3, v2, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    const/high16 v3, 0x41200000    # 10.0f

    .line 173
    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    iput v1, v2, Landroid/widget/LinearLayout$LayoutParams;->bottomMargin:I

    .line 174
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->content:Landroid/widget/LinearLayout;

    invoke-virtual {p0, v0, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    return-void
.end method

.method public final footer()Landroid/widget/LinearLayout;
    .registers 1

    .line 136
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->footer:Landroid/widget/LinearLayout;

    return-object p0
.end method

.method public final label(Ljava/lang/String;)V
    .registers 6

    .line 162
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Sheet;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v0, v0, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const/high16 v1, 0x41400000    # 12.0f

    iget-object v2, p0, Lcom/etherealnymph/courseflow/Sheet;->activity:Landroid/app/Activity;

    const/4 v3, 0x1

    invoke-static {v2, p1, v1, v0, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    const/high16 v0, 0x41500000    # 13.0f

    .line 163
    invoke-static {v2, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    const/high16 v1, 0x40e00000    # 7.0f

    invoke-static {v2, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/4 v2, 0x0

    invoke-virtual {p1, v2, v0, v2, v1}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 164
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->content:Landroid/widget/LinearLayout;

    invoke-virtual {p0, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    return-void
.end method

.method public final palette()Lcom/etherealnymph/courseflow/Palette;
    .registers 1

    .line 124
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->p:Lcom/etherealnymph/courseflow/Palette;

    return-object p0
.end method

.method public final show()V
    .registers 1

    .line 203
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet;->dialog:Landroid/app/Dialog;

    invoke-virtual {p0}, Landroid/app/Dialog;->show()V

    return-void
.end method
