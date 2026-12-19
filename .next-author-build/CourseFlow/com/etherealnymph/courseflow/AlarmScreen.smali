.class public final Lcom/etherealnymph/courseflow/AlarmScreen;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/MainActivity$Screen;


# instance fields
.field public final synthetic $r8$classId:I

.field private final a:Lcom/etherealnymph/courseflow/MainActivity;

.field private final p:Lcom/etherealnymph/courseflow/Palette;

.field private final store:Lcom/etherealnymph/courseflow/Store;


# direct methods
.method public static $r8$lambda$0DfoWqhdM9-K98ymcOOQJ-9lD04(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 18

    move-object/from16 v0, p0

    .line 347
    new-instance v1, Lcom/etherealnymph/courseflow/Sheet;

    .line 347
    iget-object v2, v0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 347
    iget-object v3, v0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v4, "\u5f55\u97f3\u4fdd\u5b58\u76ee\u5f55"

    const-string v5, "\u53ea\u5f71\u54cd\u4e4b\u540e\u7684\u65b0\u5f55\u97f3\uff0c\u5df2\u6709\u5f55\u97f3\u4e0d\u4f1a\u79fb\u52a8"

    invoke-direct {v1, v2, v3, v4, v5}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const-string v4, "Music/\u65f6\u5c7f"

    const-string v5, "\u97f3\u4e50 / \u65f6\u5c7f\uff08\u63a8\u8350\uff09"

    .line 348
    filled-new-array {v4, v5}, [Ljava/lang/String;

    move-result-object v4

    const-string v5, "Music"

    const-string v6, "\u97f3\u4e50\u6839\u76ee\u5f55"

    filled-new-array {v5, v6}, [Ljava/lang/String;

    move-result-object v5

    const-string v6, "Download/\u65f6\u5c7f"

    const-string v7, "\u4e0b\u8f7d / \u65f6\u5c7f"

    filled-new-array {v6, v7}, [Ljava/lang/String;

    move-result-object v6

    const-string v7, "Music/Recordings/\u65f6\u5c7f"

    const-string v8, "\u97f3\u4e50 / Recordings / \u65f6\u5c7f"

    filled-new-array {v7, v8}, [Ljava/lang/String;

    move-result-object v7

    filled-new-array {v4, v5, v6, v7}, [[Ljava/lang/String;

    move-result-object v4

    .line 354
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    const/4 v6, 0x0

    move v7, v6

    :goto_39
    const/4 v8, 0x4

    iget v9, v3, Lcom/etherealnymph/courseflow/Palette;->faint:I

    if-ge v7, v8, :cond_f3

    .line 355
    aget-object v8, v4, v7

    .line 356
    aget-object v10, v8, v6

    iget-object v11, v0, Lcom/etherealnymph/courseflow/AlarmScreen;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v11, v11, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v11, v11, Lcom/etherealnymph/courseflow/Store$Data;->recordingDir:Ljava/lang/String;

    invoke-virtual {v10, v11}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v10

    .line 357
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v11

    if-eqz v10, :cond_55

    .line 358
    iget v12, v3, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    goto :goto_57

    :cond_55
    iget v12, v3, Lcom/etherealnymph/courseflow/Palette;->surface:I

    :goto_57
    iget v13, v3, Lcom/etherealnymph/courseflow/Palette;->primary:I

    if-eqz v10, :cond_5d

    move v14, v13

    goto :goto_5f

    .line 359
    :cond_5d
    iget v14, v3, Lcom/etherealnymph/courseflow/Palette;->line:I

    :goto_5f
    const/high16 v15, 0x3f800000    # 1.0f

    const/high16 v6, 0x41400000    # 12.0f

    .line 358
    invoke-static {v2, v12, v14, v15, v6}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v12

    invoke-virtual {v11, v12}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 360
    invoke-static {v2, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    const/high16 v14, 0x41300000    # 11.0f

    invoke-static {v2, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-static {v2, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v2, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-virtual {v11, v12, v15, v6, v14}, Landroid/view/View;->setPadding(IIII)V

    .line 361
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v6

    const/4 v12, 0x1

    .line 362
    aget-object v14, v8, v12

    if-eqz v10, :cond_8c

    move-object/from16 v16, v3

    move v15, v13

    goto :goto_90

    :cond_8c
    iget v15, v3, Lcom/etherealnymph/courseflow/Palette;->ink:I

    move-object/from16 v16, v3

    :goto_90
    const/high16 v3, 0x41500000    # 13.0f

    invoke-static {v2, v14, v3, v15, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    invoke-virtual {v6, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/4 v3, 0x0

    .line 363
    aget-object v14, v8, v3

    new-instance v15, Ljava/lang/StringBuilder;

    const-string v12, "\u624b\u673a\u5b58\u50a8 / "

    invoke-direct {v15, v12}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v15, v14}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v15}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v12

    const/high16 v14, 0x41200000    # 10.0f

    invoke-static {v2, v12, v14, v9, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v9

    invoke-virtual {v6, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 364
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v12, -0x2

    const/high16 v14, 0x3f800000    # 1.0f

    invoke-direct {v9, v3, v12, v14}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v11, v6, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    if-eqz v10, :cond_cd

    const/high16 v3, 0x41600000    # 14.0f

    const-string v6, "\u2713"

    const/4 v9, 0x1

    .line 366
    invoke-static {v2, v6, v3, v13, v9}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    invoke-virtual {v11, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto :goto_ce

    :cond_cd
    const/4 v9, 0x1

    .line 367
    :goto_ce
    invoke-virtual {v11, v9}, Landroid/view/View;->setClickable(Z)V

    .line 368
    new-instance v3, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/16 v6, 0xc

    invoke-direct {v3, v0, v8, v1, v6}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v11, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 375
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v6, -0x1

    invoke-direct {v3, v6, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v6, 0x41000000    # 8.0f

    .line 377
    invoke-static {v2, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    iput v6, v3, Landroid/widget/LinearLayout$LayoutParams;->bottomMargin:I

    .line 378
    invoke-virtual {v5, v11, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v7, v7, 0x1

    move-object/from16 v3, v16

    const/4 v6, 0x0

    goto/16 :goto_39

    .line 380
    :cond_f3
    invoke-virtual {v1, v5}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const/high16 v0, 0x41280000    # 10.5f

    const-string v3, "\u8fd9\u4e9b\u76ee\u5f55\u4f1a\u76f4\u63a5\u51fa\u73b0\u5728\u624b\u673a\u7684\u6587\u4ef6\u7ba1\u7406\u5668/\u97f3\u4e50\u5e94\u7528\u4e2d\u3002"

    const/4 v4, 0x0

    .line 381
    invoke-static {v2, v3, v0, v9, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/high16 v3, 0x40800000    # 4.0f

    .line 383
    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {v0, v4, v2, v4, v4}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 384
    invoke-virtual {v1, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 385
    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static synthetic $r8$lambda$2WCmCey5Mt9LFSEROIxPR1HTWOQ(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 1

    .line 225
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 225
    invoke-static {p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->showTimetableFormat(Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void
.end method

.method public static synthetic $r8$lambda$6nBmqxQmmZIb_dOzRrcJC-kD5_w(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 1

    .line 216
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 216
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->slotManager(Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void
.end method

.method public static synthetic $r8$lambda$AK8I5r-1MRGLCYFOoyDJj-L6wDk(Lcom/etherealnymph/courseflow/AlarmScreen;[Ljava/lang/String;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 7

    .line 369
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 369
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    const/4 v2, 0x0

    aget-object v3, p1, v2

    iput-object v3, v1, Lcom/etherealnymph/courseflow/Store$Data;->recordingDir:Ljava/lang/String;

    .line 370
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 371
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 372
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    .line 373
    aget-object p1, p1, v2

    new-instance p2, Ljava/lang/StringBuilder;

    const-string v0, "\u65b0\u5f55\u97f3\u5c06\u4fdd\u5b58\u5230 "

    invoke-direct {p2, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void
.end method

.method public static $r8$lambda$AVgEz_r5s3DaQveKI-WjsZHptBA(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 7

    .line 416
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    .line 416
    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 416
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u6570\u636e\u4e0e\u9690\u79c1"

    const-string v3, "\u6ca1\u6709\u670d\u52a1\u5668\uff0c\u4e5f\u6ca1\u6709\u8d26\u53f7"

    invoke-direct {v0, v1, p0, v2, v3}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const-string v2, "\u00b7 \u8bfe\u7a0b\u8868\u3001\u7b14\u8bb0\u3001\u5f85\u529e\u3001\u8bbe\u7f6e\u4fdd\u5b58\u5728\u5e94\u7528\u79c1\u6709\u76ee\u5f55\u4e2d\u3002\n\n\u00b7 \u5e94\u7528\u4e0d\u7533\u8bf7\u7f51\u7edc\u6743\u9650\uff0c\u4e0d\u4f1a\u4e0a\u4f20\u4efb\u4f55\u5185\u5bb9\u3002\n\n\u00b7 \u79c1\u5bc6\u7b14\u8bb0\u7684\u6807\u9898\u548c\u6b63\u6587\u4f7f\u7528 AES-256-GCM \u52a0\u5bc6\uff0c\u5bc6\u94a5\u7531\u5bc6\u7801\u7ecf PBKDF2-HMAC-SHA256 \u6d3e\u751f\uff0c\u4ec5\u5b58\u5728\u4e8e\u89e3\u9501\u540e\u7684\u5185\u5b58\u4e2d\u3002\n\n\u00b7 \u5bfc\u51fa\u6587\u4ef6\u7531\u4f60\u9009\u62e9\u4fdd\u5b58\u4f4d\u7f6e\u3002\u52a0\u5bc6\u79c1\u5bc6\u7b14\u8bb0\u7684\u5bfc\u51fa\u53ea\u5305\u542b\u5bc6\u6587\uff0c\u5bc6\u7801\u4e0d\u4f1a\u5199\u5165\u6587\u4ef6\u3002\n\n\u00b7 \u5378\u8f7d\u5e94\u7528\u4f1a\u5220\u9664\u672c\u5730\u6570\u636e\uff0c\u8bf7\u5148\u5bfc\u51fa\u5907\u4efd\u3002"

    const/high16 v3, 0x41500000    # 13.0f

    .line 417
    iget v4, p0, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const/4 v5, 0x0

    invoke-static {v1, v2, v3, v4, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    const/high16 v3, 0x40800000    # 4.0f

    .line 424
    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    int-to-float v3, v3

    const/high16 v4, 0x3f800000    # 1.0f

    invoke-virtual {v2, v3, v4}, Landroid/widget/TextView;->setLineSpacing(FF)V

    .line 425
    invoke-virtual {v0, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v2, "\u77e5\u9053\u4e86"

    .line 426
    invoke-static {v1, v2, p0}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object p0

    .line 427
    new-instance v1, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;

    const/4 v2, 0x4

    invoke-direct {v1, v0, v2}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {p0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 428
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->footer()Landroid/widget/LinearLayout;

    move-result-object v1

    invoke-virtual {v1, p0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 429
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static synthetic $r8$lambda$C4Mjepvqy0BZawjti0lpo5lFkjU(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Ljava/lang/String;[Landroid/widget/TextView;[Ljava/lang/String;[Landroid/widget/LinearLayout;)V
    .registers 10

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 328
    iput-object p2, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    const/4 p1, 0x0

    move v0, p1

    :goto_7
    const/4 v1, 0x4

    if-ge v0, v1, :cond_1a

    .line 329
    aget-object v1, p3, v0

    aget-object v2, p4, v0

    invoke-virtual {v2, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    iget-object v3, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {v1, v2, v3}, Lcom/etherealnymph/courseflow/Ui;->setChipSelected(Landroid/widget/TextView;ZLcom/etherealnymph/courseflow/Palette;)V

    add-int/lit8 v0, v0, 0x1

    goto :goto_7

    .line 330
    :cond_1a
    aget-object p0, p5, p1

    if-eqz p0, :cond_34

    const-string p3, "custom"

    .line 331
    invoke-virtual {p3, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p3

    if-nez p3, :cond_31

    const-string p3, "workday_plus"

    invoke-virtual {p3, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-eqz p2, :cond_2f

    goto :goto_31

    :cond_2f
    const/16 p1, 0x8

    .line 330
    :cond_31
    :goto_31
    invoke-virtual {p0, p1}, Landroid/view/View;->setVisibility(I)V

    :cond_34
    return-void
.end method

.method public static synthetic $r8$lambda$D0aeWdamNPaUawGl11gpBLxmIoI(Lcom/etherealnymph/courseflow/AlarmScreen;Ljava/lang/String;)V
    .registers 2

    .line 198
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 198
    invoke-virtual {p0, p1}, Lcom/etherealnymph/courseflow/MainActivity;->setThemeMode(Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$EfLyoECFzGS4OOKAT48t29EwvEI(Lcom/etherealnymph/courseflow/AlarmScreen;[Ljava/lang/String;Landroid/widget/TextView;)V
    .registers 6

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 376
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    new-instance v1, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;

    const/4 v2, 0x1

    invoke-direct {v1, p1, p2, v2}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;-><init>(Ljava/lang/Object;Landroid/widget/TextView;I)V

    iget-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {p1, p0, v0, v1}, Lcom/etherealnymph/courseflow/Pickers;->date(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/time/LocalDate;Lcom/etherealnymph/courseflow/Pickers$OnDate;)V

    return-void
.end method

.method public static $r8$lambda$GpKv7takkr6k0CiHrNlFcyEZtJw(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 10

    .line 389
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    .line 389
    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 389
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u5173\u4e8e\u65f6\u5c7f"

    const-string v3, "CourseFlow Next \u00b7 v1.3.0"

    invoke-direct {v0, v1, p0, v2, v3}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 390
    new-instance v2, Landroid/widget/LinearLayout;

    invoke-direct {v2, v1}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 v3, 0x0

    .line 391
    invoke-virtual {v2, v3}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const/16 v4, 0x11

    .line 392
    invoke-virtual {v2, v4}, Landroid/widget/LinearLayout;->setGravity(I)V

    const/high16 v5, 0x41200000    # 10.0f

    .line 393
    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    const/high16 v6, 0x41900000    # 18.0f

    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v2, v3, v5, v3, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 394
    new-instance v5, Landroid/widget/ImageView;

    invoke-direct {v5, v1}, Landroid/widget/ImageView;-><init>(Landroid/content/Context;)V

    const v6, 0x7f030001

    .line 395
    invoke-virtual {v5, v6}, Landroid/widget/ImageView;->setImageResource(I)V

    const/4 v6, 0x2

    .line 396
    invoke-virtual {v5, v6}, Landroid/view/View;->setImportantForAccessibility(I)V

    .line 397
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v7, 0x42800000    # 64.0f

    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-direct {v6, v8, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v2, v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 398
    invoke-virtual {v0, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const/high16 v2, 0x41500000    # 13.0f

    .line 399
    iget v5, p0, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const-string v6, "\u4e00\u6b3e\u5b89\u9759\u3001\u79bb\u7ebf\u4f18\u5148\u7684\u8bfe\u7a0b\u8868\u4e0e\u4e2a\u4eba\u4efb\u52a1\u5de5\u5177\u3002\u5468\u8bfe\u8868\u3001\u65e5\u7a0b\u3001\u7b14\u8bb0\u4e0e\u5f85\u529e\u88ab\u653e\u5728\u540c\u4e00\u4e2a\u5bb9\u5668\u91cc\uff0c\u6570\u636e\u53ea\u5c5e\u4e8e\u4f60\u3002"

    invoke-static {v1, v6, v2, v5, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    .line 401
    invoke-virtual {v2, v4}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v4, 0x40800000    # 4.0f

    .line 402
    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    int-to-float v4, v4

    const/high16 v5, 0x3f800000    # 1.0f

    invoke-virtual {v2, v4, v5}, Landroid/widget/TextView;->setLineSpacing(FF)V

    .line 403
    invoke-virtual {v0, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v2, "\u80fd\u529b"

    .line 404
    invoke-virtual {v0, v2}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    const/high16 v2, 0x41480000    # 12.5f

    .line 405
    iget v4, p0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const-string v5, "\u00b7 \u5468\u8bfe\u8868 / \u65e5\u8bfe\u7a0b\u4efb\u52a1 / \u5468\u8bfe\u7a0b\u4efb\u52a1\n\u00b7 \u591a\u6559\u5e08\u3001\u5206\u6bb5\u65f6\u95f4\u3001\u5b66\u671f\u7b2c\u4e00\u5468\n\u00b7 \u8ddf\u968f\u7cfb\u7edf\u3001\u65e5\u95f4\u548c\u591c\u95f4\u4e3b\u9898\n\u00b7 \u7b14\u8bb0\u4e0e\u5f85\u529e\u641c\u7d22\u3001\u65f6\u95f4\u63d0\u9192\n\u00b7 AES-256-GCM \u79c1\u5bc6\u7b14\u8bb0\n\u00b7 \u8bfe\u7a0b\u8868\u4e0e\u7b14\u8bb0\u5f85\u529e JSON \u5bfc\u5165\u5bfc\u51fa"

    invoke-static {v1, v5, v2, v4, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    invoke-virtual {v0, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v2, "\u7248\u672c"

    .line 407
    invoke-virtual {v0, v2}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    const/high16 v2, 0x41400000    # 12.0f

    .line 408
    iget v4, p0, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const-string v5, "1.3.0  \u00b7  versionCode 5  \u00b7  targetSdk 34 (Android 14)"

    invoke-static {v1, v5, v2, v4, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    invoke-virtual {v0, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v2, "\u5173\u95ed"

    .line 409
    invoke-static {v1, v2, p0}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object p0

    .line 410
    new-instance v1, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;

    const/4 v2, 0x5

    invoke-direct {v1, v0, v2}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {p0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 411
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->footer()Landroid/widget/LinearLayout;

    move-result-object v1

    invoke-virtual {v1, p0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 412
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static synthetic $r8$lambda$I1QYbtmRh0R9GfF8q8FsIH6RBmg(Lcom/etherealnymph/courseflow/AlarmScreen;Landroid/widget/TextView;Landroid/os/Handler;[Ljava/lang/Runnable;)V
    .registers 20

    invoke-virtual/range {p0 .. p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 81
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    move-object/from16 v2, p0

    iget-object v2, v2, Lcom/etherealnymph/courseflow/AlarmScreen;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-wide v2, v2, Lcom/etherealnymph/courseflow/Store$Data;->createdAt:J

    sub-long/2addr v0, v2

    const-wide/16 v2, 0x3e8

    div-long/2addr v0, v2

    const-wide/16 v4, 0x0

    invoke-static {v4, v5, v0, v1}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v0

    const-wide/32 v4, 0x15180

    .line 82
    div-long v6, v0, v4

    const-wide/16 v8, 0x16d

    .line 83
    div-long v10, v6, v8

    .line 84
    rem-long v8, v6, v8

    const-wide/16 v12, 0x1e

    div-long/2addr v8, v12

    .line 85
    rem-long/2addr v6, v12

    .line 86
    rem-long v4, v0, v4

    const-wide/16 v12, 0xe10

    div-long/2addr v4, v12

    .line 87
    rem-long v12, v0, v12

    const-wide/16 v14, 0x3c

    div-long/2addr v12, v14

    .line 88
    rem-long/2addr v0, v14

    .line 89
    new-instance v14, Ljava/lang/StringBuilder;

    const-string v15, "\u65f6\u5c7f\u5df2\u966a\u4f34\u4f60 "

    invoke-direct {v14, v15}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v14, v10, v11}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v10, " \u5e74 "

    invoke-virtual {v14, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v14, v8, v9}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v8, " \u4e2a\u6708 "

    invoke-virtual {v14, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v14, v6, v7}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v6, " \u5929 "

    invoke-virtual {v14, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v14, v4, v5}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v4, " \u65f6 "

    invoke-virtual {v14, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v14, v12, v13}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v4, " \u5206 "

    invoke-virtual {v14, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v14, v0, v1}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v0, " \u79d2"

    invoke-virtual {v14, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v14}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    move-object/from16 v1, p1

    invoke-virtual {v1, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const/4 v0, 0x0

    .line 91
    aget-object v0, p3, v0

    move-object/from16 v1, p2

    invoke-virtual {v1, v0, v2, v3}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    return-void
.end method

.method public static synthetic $r8$lambda$I6f3y_YD6EhWOLIbfLu5yu0gbN4(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 1

    .line 267
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 267
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static $r8$lambda$J-wBWQDZ8QjgJNuacocN7E8fDiE(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 3

    .line 244
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/4 v0, 0x1

    .line 244
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->notesOpenPrivate:Z

    const/4 v1, 0x2

    .line 391
    invoke-virtual {p0, v1, v0}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    return-void
.end method

.method public static synthetic $r8$lambda$J86KbNHO2FGcUtp0xmIH475ISYw(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;)V
    .registers 11

    .line 273
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 273
    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u91cd\u590d\u95f4\u9694"

    const-string v3, "\u5206\u949f"

    const/4 v4, 0x1

    const/16 v5, 0x3c

    iget v6, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatIntervalMin:I

    new-instance v7, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda8;

    const/4 p0, 0x1

    invoke-direct {v7, p1, p2, p0}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda8;-><init>(Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;I)V

    invoke-static/range {v0 .. v7}, Lcom/etherealnymph/courseflow/Pickers;->number(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;IIILcom/etherealnymph/courseflow/Pickers$OnNumber;)V

    return-void
.end method

.method public static synthetic $r8$lambda$Jaf0TJ6Gl7PgBYXiTVfLYWFDsG8(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 52
    new-instance v0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;

    const/4 v1, 0x0

    invoke-direct {v0, v1, p0}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;-><init>(ILjava/lang/Object;)V

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Pickers;->openHolidayManager(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/Runnable;)V

    return-void
.end method

.method public static synthetic $r8$lambda$KEY7PwaInitKlTneFPJ_8JMOwc4(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 1

    .line 52
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 52
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$M5f7RiC6WfMJo4NN9PDJJ116TOc(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 11

    .line 440
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 440
    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u5220\u9664\u8fd9\u4e2a\u95f9\u949f\uff1f"

    const-string v3, "\u4fdd\u5b58\u540e\u5c06\u4e0d\u518d\u54cd\u94c3\u3002"

    const-string v4, "\u5220\u9664"

    const/4 v5, 0x1

    new-instance v6, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;

    const/4 v7, 0x0

    invoke-direct {v6, p0, p1, p2, v7}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;-><init>(Lcom/etherealnymph/courseflow/MainActivity$Screen;Ljava/lang/Object;Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void
.end method

.method public static synthetic $r8$lambda$M9ywpqmp5bPgrOVnM4edRreJzOs(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;)V
    .registers 2

    .line 216
    invoke-direct {p0, p1}, Lcom/etherealnymph/courseflow/AlarmScreen;->edit(Lcom/etherealnymph/courseflow/Store$Alarm;)V

    return-void
.end method

.method public static synthetic $r8$lambda$MbKFkp7R4fvHnJxlaj2nLONiXrI(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;)V
    .registers 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 406
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    xor-int/lit8 v0, v0, 0x1

    iput-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    if-eqz v0, :cond_e

    const-string v0, "\u5df2\u5f00\u542f"

    goto :goto_10

    :cond_e
    const-string v0, "\u5173\u95ed"

    .line 407
    :goto_10
    invoke-virtual {p2, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 408
    iget-boolean p1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {p2, p1, p0}, Lcom/etherealnymph/courseflow/Ui;->setChipSelected(Landroid/widget/TextView;ZLcom/etherealnymph/courseflow/Palette;)V

    return-void
.end method

.method public static synthetic $r8$lambda$Q7olIMBCXXFh3-ZB3R6NZ90LLvQ(Lcom/etherealnymph/courseflow/AlarmScreen;[Ljava/lang/String;Landroid/widget/TextView;)V
    .registers 6

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 380
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    const-wide/16 v1, 0x1

    invoke-virtual {v0, v1, v2}, Ljava/time/LocalDate;->plusMonths(J)Ljava/time/LocalDate;

    move-result-object v0

    new-instance v1, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;

    const/4 v2, 0x0

    invoke-direct {v1, p1, p2, v2}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;-><init>(Ljava/lang/Object;Landroid/widget/TextView;I)V

    iget-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {p1, p0, v0, v1}, Lcom/etherealnymph/courseflow/Pickers;->date(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/time/LocalDate;Lcom/etherealnymph/courseflow/Pickers$OnDate;)V

    return-void
.end method

.method public static synthetic $r8$lambda$QQCZJtbyddeV1FXc4E8UoqzLSCI(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;)V
    .registers 11

    .line 278
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 278
    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u54cd\u94c3\u65f6\u957f"

    const-string v3, "\u79d2"

    const/4 v4, 0x5

    const/16 v5, 0x78

    iget v6, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->ringSeconds:I

    new-instance v7, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda8;

    const/4 p0, 0x0

    invoke-direct {v7, p1, p2, p0}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda8;-><init>(Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;I)V

    invoke-static/range {v0 .. v7}, Lcom/etherealnymph/courseflow/Pickers;->number(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;IIILcom/etherealnymph/courseflow/Pickers$OnNumber;)V

    return-void
.end method

.method public static synthetic $r8$lambda$R_CDtdBgBhNtDF1_TI25UcINekk(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 1

    .line 212
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 212
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->editTerm(Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void
.end method

.method public static $r8$lambda$Tyx__5wJTYTpNxjk8GJk3C3afig(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 9

    .line 433
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 433
    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u6e05\u7a7a\u5168\u90e8\u6570\u636e\uff1f"

    const-string v3, "\u8bfe\u7a0b\u8868\u3001\u7b14\u8bb0\u3001\u5f85\u529e\u3001\u79c1\u5bc6\u7a7a\u95f4\u4e0e\u5bfc\u5165\u7684\u8bbe\u7f6e\u90fd\u4f1a\u88ab\u5220\u9664\u3002\u8fd9\u4e2a\u64cd\u4f5c\u4e0d\u53ef\u64a4\u9500\uff0c\u5efa\u8bae\u5148\u5bfc\u51fa\u5907\u4efd\u3002"

    const-string v4, "\u6e05\u7a7a\u5168\u90e8"

    const/4 v5, 0x1

    new-instance v6, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    const/16 v7, 0xc

    invoke-direct {v6, p0, v7}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void
.end method

.method public static synthetic $r8$lambda$UC2QBbaQa-rjhu1rYtuyuNz9zVc(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/EditText;Landroid/widget/EditText;[Ljava/lang/String;[Ljava/lang/String;ZLcom/etherealnymph/courseflow/Sheet;)V
    .registers 12

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 415
    invoke-virtual {p2}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p2

    invoke-virtual {p2}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p2

    invoke-virtual {p2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p2

    iput-object p2, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    .line 416
    iget-object p2, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->extraDates:Ljava/util/ArrayList;

    invoke-virtual {p2}, Ljava/util/ArrayList;->clear()V

    .line 417
    invoke-virtual {p3}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p2

    invoke-virtual {p2}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p2

    const-string p3, "[,\uff0c\u3001;\uff1b\\s]+"

    invoke-virtual {p2, p3}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object p2

    array-length p3, p2

    const/4 v0, 0x0

    move v1, v0

    :goto_27
    if-ge v1, p3, :cond_41

    aget-object v2, p2, v1

    .line 418
    invoke-virtual {v2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v2

    if-eqz v2, :cond_3e

    .line 419
    iget-object v3, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->extraDates:Ljava/util/ArrayList;

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v3, v2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_3e
    add-int/lit8 v1, v1, 0x1

    goto :goto_27

    .line 421
    :cond_41
    aget-object p2, p4, v0

    iput-object p2, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->startDate:Ljava/lang/String;

    .line 422
    aget-object p2, p5, v0

    iput-object p2, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->endDate:Ljava/lang/String;

    .line 423
    iget-object p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->store:Lcom/etherealnymph/courseflow/Store;

    if-eqz p6, :cond_55

    iget-object p3, p2, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p3, p3, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-virtual {p3, p1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_7e

    .line 425
    :cond_55
    :goto_55
    iget-object p3, p2, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p3, p3, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-virtual {p3}, Ljava/util/ArrayList;->size()I

    move-result p3

    if-ge v0, p3, :cond_7e

    .line 426
    iget-object p3, p2, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p3, p3, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-virtual {p3, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object p3

    check-cast p3, Lcom/etherealnymph/courseflow/Store$Alarm;

    iget-object p3, p3, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    iget-object p4, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    invoke-virtual {p3, p4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p3

    if-eqz p3, :cond_7b

    .line 427
    iget-object p3, p2, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p3, p3, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-virtual {p3, v0, p1}, Ljava/util/ArrayList;->set(ILjava/lang/Object;)Ljava/lang/Object;

    goto :goto_7e

    :cond_7b
    add-int/lit8 v0, v0, 0x1

    goto :goto_55

    .line 432
    :cond_7e
    :goto_7e
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 433
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->schedule(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V

    .line 434
    invoke-virtual {p7}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 435
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    if-eqz p6, :cond_91

    const-string p1, "\u95f9\u949f\u5df2\u521b\u5efa"

    goto :goto_93

    :cond_91
    const-string p1, "\u95f9\u949f\u5df2\u4fdd\u5b58"

    .line 436
    :goto_93
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$ZFJhefaOD7jVHNC3Uzw7E7h6vLI(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 1

    .line 50
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 50
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->show(Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void
.end method

.method public static synthetic $r8$lambda$ZrE7ck88wXAn3ZPOGerhNPAQ9jo(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;ILandroid/widget/TextView;)V
    .registers 5

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 355
    iget v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->weekdays:I

    xor-int/2addr v0, p2

    iput v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->weekdays:I

    and-int p1, v0, p2

    if-eqz p1, :cond_e

    const/4 p1, 0x1

    goto :goto_f

    :cond_e
    const/4 p1, 0x0

    .line 356
    :goto_f
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {p3, p1, p0}, Lcom/etherealnymph/courseflow/Ui;->setChipSelected(Landroid/widget/TextView;ZLcom/etherealnymph/courseflow/Palette;)V

    return-void
.end method

.method public static synthetic $r8$lambda$ZymgTIMC01H2IILLuHshodgovwA(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 7

    .line 442
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 442
    invoke-static {v0, p1}, Lcom/etherealnymph/courseflow/Pickers;->cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V

    .line 443
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    new-instance v2, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;

    const/4 v3, 0x0

    invoke-direct {v2, v3, p1}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;-><init>(ILjava/lang/Object;)V

    invoke-virtual {v1, v2}, Ljava/util/ArrayList;->removeIf(Ljava/util/function/Predicate;)Z

    .line 444
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 445
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 446
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$aQ3Q4mHj2jE3PLqz_teaZiWoTNI(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 2

    const/4 v0, 0x0

    .line 56
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;->edit(Lcom/etherealnymph/courseflow/Store$Alarm;)V

    return-void
.end method

.method public static synthetic $r8$lambda$clOzzkapTzX7jVN3pC36CFnGqSA(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;)V
    .registers 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 300
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->vibrate:Z

    xor-int/lit8 v0, v0, 0x1

    iput-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->vibrate:Z

    .line 301
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {p2, v0, p0}, Lcom/etherealnymph/courseflow/Ui;->setChipSelected(Landroid/widget/TextView;ZLcom/etherealnymph/courseflow/Palette;)V

    return-void
.end method

.method public static synthetic $r8$lambda$csmp4ErOn16bnw8E_mmhadk3vjg(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 2

    const/4 v0, 0x0

    .line 91
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;->edit(Lcom/etherealnymph/courseflow/Store$Alarm;)V

    return-void
.end method

.method public static synthetic $r8$lambda$eE1vPbJ7iSecfMAtaGV8pQJ6d3o(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 267
    new-instance v0, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    const/16 v1, 0xb

    invoke-direct {v0, p0, v1}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Pickers;->openHolidayManager(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/Runnable;)V

    return-void
.end method

.method public static synthetic $r8$lambda$gTnjjRKkWE_wOBFBZ6RzBHi792Y(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;)V
    .registers 11

    .line 268
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 268
    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u91cd\u590d\u6b21\u6570"

    const-string v3, "\u6b21"

    const/4 v4, 0x1

    const/16 v5, 0xa

    iget v6, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatCount:I

    new-instance v7, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda8;

    const/4 p0, 0x2

    invoke-direct {v7, p1, p2, p0}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda8;-><init>(Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;I)V

    invoke-static/range {v0 .. v7}, Lcom/etherealnymph/courseflow/Pickers;->number(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;IIILcom/etherealnymph/courseflow/Pickers$OnNumber;)V

    return-void
.end method

.method public static synthetic $r8$lambda$gqQYFuTt3sr93jcOGG3_etc97wk(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 5

    .line 436
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 436
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_a
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    iget-object v3, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    if-eqz v2, :cond_1c

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Todo;

    invoke-static {v3, v2}, Lcom/etherealnymph/courseflow/Pickers;->cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;)V

    goto :goto_a

    .line 437
    :cond_1c
    iget-object p0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    new-instance v1, Lcom/etherealnymph/courseflow/Store$Vault;

    const/4 v2, 0x2

    invoke-direct {v1, v2}, Lcom/etherealnymph/courseflow/Store$Vault;-><init>(I)V

    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 438
    iget-object p0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->clear()V

    .line 439
    iget-object p0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->clear()V

    .line 440
    iget-object p0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    const/4 v1, 0x0

    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 441
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    const/4 p0, 0x0

    .line 442
    iput p0, v3, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    .line 443
    iput p0, v3, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    .line 444
    iput-boolean p0, v3, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekMode:Z

    .line 445
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object p0

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p0

    iput-object p0, v3, Lcom/etherealnymph/courseflow/MainActivity;->agendaSelectedDate:Ljava/lang/String;

    const/4 p0, 0x6

    const/4 v0, 0x1

    .line 446
    invoke-virtual {v3, p0, v0}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    const-string p0, "\u5168\u90e8\u6570\u636e\u5df2\u6e05\u7a7a"

    .line 447
    invoke-static {v3, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$k5MpzSTKB5uzqOe5g2vwS27yMSE(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 1

    .line 152
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 152
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->editTerm(Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void
.end method

.method public static synthetic $r8$lambda$oO_ztKm-RxTSCvTYTVg_VUc1ECI(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 2

    .line 78
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/4 v0, 0x1

    .line 78
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/MainActivity;->maybeAskNotifications(Z)V

    return-void
.end method

.method public static synthetic $r8$lambda$rxD7PJA28U5-apqgOfU2OxqaLGQ(Lcom/etherealnymph/courseflow/AlarmScreen;)V
    .registers 3

    const/4 v0, 0x1

    .line 263
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/4 v1, 0x4

    .line 263
    invoke-virtual {p0, v1, v0}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    return-void
.end method

.method public static synthetic $r8$lambda$tlq3OJpZX9LJaU5g8GYXqJ6dKS4(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;)V
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 202
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    xor-int/lit8 v0, v0, 0x1

    iput-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    .line 203
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->store:Lcom/etherealnymph/courseflow/Store;

    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 204
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->schedule(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V

    .line 205
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$x-24n_NAovzyrxY-0DnGnWO7tYQ(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;)V
    .registers 6

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 255
    iget v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    iget v1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    invoke-static {v0, v1}, Ljava/time/LocalTime;->of(II)Ljava/time/LocalTime;

    move-result-object v0

    new-instance v1, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda8;

    const/4 v2, 0x3

    invoke-direct {v1, p1, p2, v2}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda8;-><init>(Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;I)V

    iget-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {p1, p0, v0, v1}, Lcom/etherealnymph/courseflow/Pickers;->time(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/time/LocalTime;Lcom/etherealnymph/courseflow/Pickers$OnTime;)V

    return-void
.end method

.method static bridge synthetic -$$Nest$smremainingText(J)Ljava/lang/String;
    .registers 2

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/AlarmScreen;->remainingText(J)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;I)V
    .registers 4

    iput p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$classId:I

    const/4 v0, 0x1

    if-eq p2, v0, :cond_17

    .line 28
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 29
    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 30
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object p2

    iput-object p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 31
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    return-void

    .line 29
    :cond_17
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 30
    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 31
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object p2

    iput-object p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 32
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    return-void
.end method

.method private addDivider(Landroid/widget/LinearLayout;)V
    .registers 6

    .line 303
    new-instance v0, Landroid/view/View;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-direct {v0, v1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 304
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    iget p0, p0, Lcom/etherealnymph/courseflow/Palette;->line:I

    invoke-virtual {v0, p0}, Landroid/view/View;->setBackgroundColor(I)V

    .line 305
    new-instance p0, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v2, 0x3f800000    # 1.0f

    .line 306
    invoke-static {v1, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/4 v3, -0x1

    invoke-direct {p0, v3, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v2, 0x42680000    # 58.0f

    .line 307
    invoke-static {v1, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    iput v1, p0, Landroid/widget/LinearLayout$LayoutParams;->leftMargin:I

    .line 308
    invoke-virtual {p1, v0, p0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    return-void
.end method

.method private addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V
    .registers 22

    move-object v0, p0

    move-object/from16 v1, p5

    .line 313
    iget-object v2, v0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    const/high16 v4, 0x41500000    # 13.0f

    .line 314
    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v5, 0x41300000    # 11.0f

    invoke-static {v2, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    const/high16 v7, 0x41400000    # 12.0f

    invoke-static {v2, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-static {v2, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v3, v4, v6, v7, v8}, Landroid/view/View;->setPadding(IIII)V

    const/high16 v4, 0x42680000    # 58.0f

    .line 315
    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v3, v4}, Landroid/view/View;->setMinimumHeight(I)V

    .line 316
    iget-object v0, v0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v4, v0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/16 v6, 0xe

    invoke-static {v4, v6}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v4

    const/4 v6, 0x0

    const/4 v7, 0x0

    invoke-static {v2, v7, v6, v4}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v4

    invoke-virtual {v3, v4}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 317
    new-instance v4, Landroid/widget/FrameLayout;

    invoke-direct {v4, v2}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    if-eqz p6, :cond_48

    .line 318
    iget v6, v0, Lcom/etherealnymph/courseflow/Palette;->accentSoft:I

    goto :goto_4a

    :cond_48
    iget v6, v0, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    :goto_4a
    invoke-static {v2, v6, v5}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v5

    invoke-virtual {v4, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    iget v5, v0, Lcom/etherealnymph/courseflow/Palette;->primary:I

    iget v6, v0, Lcom/etherealnymph/courseflow/Palette;->danger:I

    if-eqz p6, :cond_59

    move v8, v6

    goto :goto_5a

    :cond_59
    move v8, v5

    :goto_5a
    const/16 v9, 0x12

    move/from16 v10, p2

    .line 319
    invoke-static {v2, v10, v9, v8}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v8

    .line 320
    new-instance v9, Landroid/widget/FrameLayout$LayoutParams;

    const/high16 v10, 0x41900000    # 18.0f

    invoke-static {v2, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {v2, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-direct {v9, v11, v10}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    const/16 v10, 0x11

    .line 321
    iput v10, v9, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 322
    invoke-virtual {v4, v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 323
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v9, 0x42100000    # 36.0f

    invoke-static {v2, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {v2, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-direct {v8, v11, v9}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v3, v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 324
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    const/high16 v8, 0x41200000    # 10.0f

    .line 325
    invoke-static {v2, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    const/high16 v9, 0x41000000    # 8.0f

    invoke-static {v2, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-virtual {v4, v8, v7, v9, v7}, Landroid/view/View;->setPadding(IIII)V

    if-eqz p6, :cond_a1

    move v8, v6

    goto :goto_a3

    .line 326
    :cond_a1
    iget v8, v0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    :goto_a3
    const/high16 v9, 0x41580000    # 13.5f

    const/4 v11, 0x1

    move-object/from16 v12, p3

    invoke-static {v2, v12, v9, v8, v11}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v8

    invoke-virtual {v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const v8, 0x412ccccd    # 10.8f

    .line 327
    iget v9, v0, Lcom/etherealnymph/courseflow/Palette;->faint:I

    move-object/from16 v12, p4

    invoke-static {v2, v12, v8, v9, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v8

    const/high16 v12, 0x40400000    # 3.0f

    .line 328
    invoke-static {v2, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-virtual {v8, v7, v12, v7, v7}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 329
    invoke-virtual {v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 330
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v12, -0x2

    const/high16 v13, 0x3f800000    # 1.0f

    invoke-direct {v8, v7, v12, v13}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v3, v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    if-eqz v1, :cond_de

    if-eqz p6, :cond_d6

    move v5, v6

    .line 333
    :cond_d6
    invoke-static {v2, v1, v5, v0}, Lcom/etherealnymph/courseflow/Ui;->pill(Landroid/content/Context;Ljava/lang/String;ILcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    .line 334
    invoke-virtual {v3, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto :goto_e8

    :cond_de
    const v0, 0x7f030009

    .line 336
    invoke-static {v2, v0, v10, v9}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v0

    invoke-virtual {v3, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 338
    :goto_e8
    invoke-virtual {v3, v11}, Landroid/view/View;->setClickable(Z)V

    .line 339
    new-instance v0, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda3;

    const/4 v1, 0x2

    move-object/from16 v2, p7

    invoke-direct {v0, v2, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda3;-><init>(Ljava/lang/Runnable;I)V

    invoke-virtual {v3, v0}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 340
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v1, -0x1

    invoke-direct {v0, v1, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    move-object v1, p1

    invoke-virtual {p1, v3, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    return-void
.end method

.method private edit(Lcom/etherealnymph/courseflow/Store$Alarm;)V
    .registers 32

    move-object/from16 v9, p0

    move-object/from16 v0, p1

    const/4 v1, 0x1

    const/4 v2, 0x0

    if-nez v0, :cond_a

    move v10, v1

    goto :goto_b

    :cond_a
    move v10, v2

    .line 222
    :goto_b
    new-instance v11, Lcom/etherealnymph/courseflow/Store$Alarm;

    invoke-direct {v11}, Lcom/etherealnymph/courseflow/Store$Alarm;-><init>()V

    const/4 v3, 0x5

    const/4 v4, 0x7

    const-string v5, "workday"

    if-eqz v10, :cond_37

    const-string v0, "alarm"

    .line 224
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    iput-object v0, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    const-string v0, "\u8d77\u5e8a"

    .line 225
    iput-object v0, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    .line 226
    iput v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    const/16 v0, 0x1e

    .line 227
    iput v0, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    .line 228
    iput-object v5, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    const/16 v4, 0x1f

    .line 229
    iput v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->weekdays:I

    .line 230
    iput v1, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatCount:I

    .line 231
    iput v3, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatIntervalMin:I

    .line 232
    iput v0, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->ringSeconds:I

    .line 233
    iput-boolean v2, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->vibrate:Z

    goto :goto_80

    .line 235
    :cond_37
    iget-object v4, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    iput-object v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    .line 236
    iget-object v4, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    iput-object v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    .line 237
    iget v4, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    iput v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    .line 238
    iget v4, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    iput v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    .line 239
    iget-boolean v4, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    iput-boolean v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    .line 240
    iget-object v4, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    iput-object v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    .line 241
    iget v4, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->weekdays:I

    iput v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->weekdays:I

    .line 242
    iget-object v4, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->startDate:Ljava/lang/String;

    iput-object v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->startDate:Ljava/lang/String;

    .line 243
    iget-object v4, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->endDate:Ljava/lang/String;

    iput-object v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->endDate:Ljava/lang/String;

    .line 244
    new-instance v4, Ljava/util/ArrayList;

    iget-object v6, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->extraDates:Ljava/util/ArrayList;

    invoke-direct {v4, v6}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    iput-object v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->extraDates:Ljava/util/ArrayList;

    .line 245
    iget v4, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatCount:I

    invoke-static {v1, v4}, Ljava/lang/Math;->max(II)I

    move-result v4

    iput v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatCount:I

    .line 246
    iget v4, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatIntervalMin:I

    invoke-static {v1, v4}, Ljava/lang/Math;->max(II)I

    move-result v1

    iput v1, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatIntervalMin:I

    .line 247
    iget v1, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->ringSeconds:I

    invoke-static {v3, v1}, Ljava/lang/Math;->max(II)I

    move-result v1

    iput v1, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->ringSeconds:I

    .line 248
    iget-boolean v0, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->vibrate:Z

    iput-boolean v0, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->vibrate:Z

    .line 250
    :goto_80
    new-instance v12, Lcom/etherealnymph/courseflow/Sheet;

    if-eqz v10, :cond_87

    const-string v0, "\u65b0\u5efa\u95f9\u949f"

    goto :goto_89

    :cond_87
    const-string v0, "\u7f16\u8f91\u95f9\u949f"

    :goto_89
    iget-object v13, v9, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v14, v9, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v1, "\u5de5\u4f5c\u65e5 / \u975e\u5de5\u4f5c\u65e5 / \u81ea\u5b9a\u4e49\u65e5\u671f"

    invoke-direct {v12, v13, v14, v0, v1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 252
    sget-object v0, Ljava/util/Locale;->CHINA:Ljava/util/Locale;

    iget v1, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    .line 253
    invoke-static {v1}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v1

    iget v3, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v3

    filled-new-array {v1, v3}, [Ljava/lang/Object;

    move-result-object v1

    const-string v3, "%02d:%02d"

    invoke-static {v0, v3, v1}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    .line 252
    invoke-static {v13, v0, v14}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    const/high16 v1, 0x41f00000    # 30.0f

    const/4 v3, 0x2

    .line 254
    invoke-virtual {v0, v3, v1}, Landroid/widget/TextView;->setTextSize(IF)V

    .line 255
    new-instance v1, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;

    invoke-direct {v1, v9, v11, v0, v2}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 261
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u91cd\u590d\u4e0e\u54cd\u94c3"

    .line 263
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 264
    invoke-static {v13}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    .line 265
    iget v1, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatCount:I

    new-instance v4, Ljava/lang/StringBuilder;

    const-string v6, "\u54cd "

    invoke-direct {v4, v6}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v1, " \u6b21"

    invoke-virtual {v4, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-static {v13, v1, v14}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v1

    .line 266
    iget v4, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatIntervalMin:I

    new-instance v6, Ljava/lang/StringBuilder;

    const-string v7, "\u95f4\u9694 "

    invoke-direct {v6, v7}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v6, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v4, " \u5206"

    invoke-virtual {v6, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v6}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-static {v13, v4, v14}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v4

    .line 267
    iget v6, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->ringSeconds:I

    new-instance v7, Ljava/lang/StringBuilder;

    const-string v8, "\u54cd\u94c3 "

    invoke-direct {v7, v8}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v7, v6}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v6, " \u79d2"

    invoke-virtual {v7, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    invoke-static {v13, v6, v14}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v6

    .line 268
    new-instance v7, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;

    invoke-direct {v7, v9, v11, v1, v3}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;I)V

    invoke-virtual {v1, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 273
    new-instance v3, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;

    const/4 v7, 0x3

    invoke-direct {v3, v9, v11, v4, v7}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;I)V

    invoke-virtual {v4, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 278
    new-instance v3, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;

    const/4 v7, 0x4

    invoke-direct {v3, v9, v11, v6, v7}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;I)V

    invoke-virtual {v6, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 283
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v7, -0x2

    const/high16 v8, 0x3f800000    # 1.0f

    invoke-direct {v3, v2, v7, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v0, v1, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 285
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v1, v2, v7, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    const/high16 v3, 0x40a00000    # 5.0f

    .line 287
    invoke-static {v13, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    iput v15, v1, Landroid/widget/LinearLayout$LayoutParams;->leftMargin:I

    .line 288
    invoke-virtual {v0, v4, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 289
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v1, v2, v7, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 291
    invoke-static {v13, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    iput v3, v1, Landroid/widget/LinearLayout$LayoutParams;->leftMargin:I

    .line 292
    invoke-virtual {v0, v6, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 293
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 294
    invoke-static {v13}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    const/high16 v1, 0x40e00000    # 7.0f

    .line 295
    invoke-static {v13, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-virtual {v0, v2, v1, v2, v2}, Landroid/view/View;->setPadding(IIII)V

    const/high16 v1, 0x41380000    # 11.5f

    const-string v3, "\u54cd\u94c3\u65f6\u540c\u65f6\u9707\u52a8"

    .line 296
    iget v15, v14, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v13, v3, v1, v15, v2}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    .line 0
    invoke-static {v2, v7, v8, v0, v1}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    const-string v1, "\u9707\u52a8"

    .line 298
    iget-boolean v2, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->vibrate:Z

    invoke-static {v13, v1, v14, v2}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v1

    .line 299
    new-instance v2, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;

    const/4 v3, 0x5

    invoke-direct {v2, v9, v11, v1, v3}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;I)V

    invoke-virtual {v1, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 303
    invoke-virtual {v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 304
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u540d\u79f0"

    .line 306
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    const-string v0, "\u4f8b\u5982\uff1a\u8d77\u5e8a / \u5403\u836f"

    .line 307
    invoke-static {v13, v0, v14}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v8

    .line 308
    iget-object v0, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    invoke-virtual {v8, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 309
    invoke-virtual {v12, v8}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u91cd\u590d\u65b9\u5f0f"

    .line 311
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 312
    invoke-static {v13}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v7

    const-string v0, "offday"

    const-string v6, "workday_plus"

    const-string v4, "custom"

    .line 313
    filled-new-array {v5, v0, v6, v4}, [Ljava/lang/String;

    move-result-object v16

    const-string v0, "\u5de5\u4f5c\u65e5"

    const-string v1, "\u975e\u5de5\u4f5c\u65e5"

    const-string v2, "\u5de5\u4f5c\u65e5+\u65e5\u671f"

    const-string v3, "\u81ea\u5b9a\u4e49"

    .line 314
    filled-new-array {v0, v1, v2, v3}, [Ljava/lang/String;

    move-result-object v17

    const/4 v0, 0x4

    new-array v5, v0, [Landroid/widget/TextView;

    const/4 v1, 0x1

    new-array v3, v1, [Landroid/widget/LinearLayout;

    const/4 v1, 0x0

    move v2, v1

    :goto_1c4
    const/16 v18, 0x0

    const/high16 v19, 0x40400000    # 3.0f

    if-ge v2, v0, :cond_258

    .line 318
    aget-object v1, v16, v2

    .line 319
    aget-object v0, v17, v2

    move-object/from16 p1, v3

    iget-object v3, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    invoke-virtual {v1, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    invoke-static {v13, v0, v14, v3}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v3

    const/high16 v0, 0x41280000    # 10.5f

    move-object/from16 v20, v1

    const/4 v1, 0x2

    .line 320
    invoke-virtual {v3, v1, v0}, Landroid/widget/TextView;->setTextSize(IF)V

    const/high16 v0, 0x40a00000    # 5.0f

    .line 321
    invoke-static {v13, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    move-object/from16 v21, v4

    const/high16 v4, 0x41000000    # 8.0f

    move-object/from16 v22, v6

    invoke-static {v13, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v13, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-static {v13, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v3, v1, v6, v0, v4}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 322
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v1, 0x3f800000    # 1.0f

    const/4 v4, -0x2

    const/4 v6, 0x0

    invoke-direct {v0, v6, v4, v1}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    const/4 v1, 0x3

    if-ne v2, v1, :cond_20c

    move/from16 v1, v18

    goto :goto_20e

    :cond_20c
    move/from16 v1, v19

    .line 324
    :goto_20e
    invoke-static {v13, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    iput v1, v0, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 325
    invoke-virtual {v7, v3, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 326
    aput-object v3, v5, v2

    .line 327
    new-instance v6, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;

    const/16 v18, 0x0

    move-object v0, v6

    move-object/from16 v4, v20

    move-object/from16 v1, p0

    move/from16 v19, v2

    move-object v2, v11

    move-object/from16 v20, p1

    move-object/from16 v23, v3

    move-object v3, v4

    move-object/from16 v24, v21

    move-object v4, v5

    move-object/from16 v21, v5

    move-object/from16 v5, v16

    move-object/from16 p1, v8

    move-object/from16 v8, v22

    move/from16 v22, v10

    move-object v10, v6

    move-object/from16 v6, v20

    move-object v9, v7

    move/from16 v7, v18

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/io/Serializable;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    move-object/from16 v0, v23

    invoke-virtual {v0, v10}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    add-int/lit8 v2, v19, 0x1

    const/4 v0, 0x4

    move-object v6, v8

    move-object v7, v9

    move-object/from16 v3, v20

    move-object/from16 v5, v21

    move/from16 v10, v22

    move-object/from16 v4, v24

    move-object/from16 v9, p0

    move-object/from16 v8, p1

    goto/16 :goto_1c4

    :cond_258
    move-object/from16 v20, v3

    move-object/from16 v24, v4

    move-object v9, v7

    move-object/from16 p1, v8

    move/from16 v22, v10

    move-object v8, v6

    const/high16 v0, 0x41280000    # 10.5f

    .line 335
    invoke-virtual {v12, v9}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 337
    invoke-static {v13}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v6

    const/4 v1, 0x0

    aput-object v6, v20, v1

    .line 339
    iget-object v1, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    move-object/from16 v2, v24

    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_284

    iget-object v1, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    invoke-virtual {v8, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_281

    goto :goto_284

    :cond_281
    const/16 v1, 0x8

    goto :goto_285

    :cond_284
    :goto_284
    const/4 v1, 0x0

    :goto_285
    invoke-virtual {v6, v1}, Landroid/view/View;->setVisibility(I)V

    const/high16 v1, 0x40c00000    # 6.0f

    .line 341
    invoke-static {v13, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/4 v2, 0x0

    invoke-virtual {v6, v2, v1, v2, v2}, Landroid/view/View;->setPadding(IIII)V

    const/high16 v1, 0x41300000    # 11.0f

    const-string v2, "\u661f\u671f\uff08\u4ec5\u81ea\u5b9a\u4e49\u6a21\u5f0f\u751f\u6548\uff09"

    const/4 v3, 0x1

    .line 342
    invoke-static {v13, v2, v1, v15, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    invoke-virtual {v6, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 343
    invoke-static {v13}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v7

    const-string v23, "\u4e00"

    const-string v24, "\u4e8c"

    const-string v25, "\u4e09"

    const-string v26, "\u56db"

    const-string v27, "\u4e94"

    const-string v28, "\u516d"

    const-string v29, "\u65e5"

    .line 344
    filled-new-array/range {v23 .. v29}, [Ljava/lang/String;

    move-result-object v8

    const/4 v1, 0x7

    new-array v9, v1, [Landroid/widget/TextView;

    const/4 v2, 0x0

    move v10, v2

    :goto_2b9
    if-ge v10, v1, :cond_306

    const/4 v0, 0x1

    shl-int v3, v0, v10

    .line 348
    aget-object v0, v8, v10

    iget v1, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->weekdays:I

    and-int/2addr v1, v3

    if-eqz v1, :cond_2c7

    const/4 v1, 0x1

    goto :goto_2c8

    :cond_2c7
    const/4 v1, 0x0

    :goto_2c8
    invoke-static {v13, v0, v14, v1}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v15

    .line 349
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v1, -0x2

    const/high16 v2, 0x3f800000    # 1.0f

    const/4 v4, 0x0

    invoke-direct {v0, v4, v1, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    const/4 v1, 0x6

    if-ne v10, v1, :cond_2db

    move/from16 v1, v18

    goto :goto_2dd

    :cond_2db
    move/from16 v1, v19

    .line 351
    :goto_2dd
    invoke-static {v13, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    iput v1, v0, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 352
    invoke-virtual {v7, v15, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 353
    aput-object v15, v9, v10

    .line 354
    new-instance v5, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;

    const/16 v16, 0x0

    const/high16 v17, 0x41280000    # 10.5f

    move-object v0, v5

    move-object/from16 v1, p0

    move-object v2, v11

    move-object v4, v15

    move-object/from16 v20, v8

    move-object v8, v5

    move/from16 v5, v16

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity$Screen;Ljava/lang/Object;ILjava/lang/Object;I)V

    invoke-virtual {v15, v8}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    add-int/lit8 v10, v10, 0x1

    const/4 v1, 0x7

    move/from16 v0, v17

    move-object/from16 v8, v20

    goto :goto_2b9

    .line 359
    :cond_306
    invoke-virtual {v6, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v1, "\u989d\u5916\u65e5\u671f\uff08\u53ef\u5199 2026-11-09, 2026-11-10\uff09"

    .line 360
    iget v2, v14, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/4 v3, 0x0

    invoke-static {v13, v1, v0, v2, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/high16 v1, 0x41000000    # 8.0f

    .line 361
    invoke-static {v13, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/high16 v4, 0x40800000    # 4.0f

    invoke-static {v13, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v0, v3, v1, v3, v4}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 362
    invoke-virtual {v6, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v0, "\u5728\u5de5\u4f5c\u65e5\u57fa\u7840\u4e0a\u989d\u5916\u54cd\u94c3\u7684\u65e5\u671f"

    .line 363
    invoke-static {v13, v0, v14}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v4

    .line 364
    iget-object v0, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->extraDates:Ljava/util/ArrayList;

    const-string v1, ", "

    invoke-static {v1, v0}, Ljava/lang/String;->join(Ljava/lang/CharSequence;Ljava/lang/Iterable;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v4, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 365
    invoke-virtual {v6, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 366
    invoke-virtual {v12, v6}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u751f\u6548\u8303\u56f4\uff08\u53ef\u7559\u7a7a\uff09"

    .line 368
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 369
    invoke-static {v13}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    .line 370
    iget-object v1, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->startDate:Ljava/lang/String;

    filled-new-array {v1}, [Ljava/lang/String;

    move-result-object v15

    .line 371
    iget-object v1, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->endDate:Ljava/lang/String;

    filled-new-array {v1}, [Ljava/lang/String;

    move-result-object v3

    const/4 v1, 0x0

    .line 372
    aget-object v5, v15, v1

    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-eqz v5, :cond_35c

    const-string v5, "\u5f00\u59cb\u65e5\u671f"

    goto :goto_35e

    :cond_35c
    aget-object v5, v15, v1

    :goto_35e
    invoke-static {v13, v5, v14}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v8

    .line 373
    aget-object v5, v3, v1

    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-eqz v5, :cond_36d

    const-string v5, "\u7ed3\u675f\u65e5\u671f"

    goto :goto_36f

    :cond_36d
    aget-object v5, v3, v1

    :goto_36f
    invoke-static {v13, v5, v14}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v9

    const/16 v5, 0x11

    .line 374
    invoke-virtual {v8, v5}, Landroid/widget/TextView;->setGravity(I)V

    .line 375
    invoke-virtual {v9, v5}, Landroid/widget/TextView;->setGravity(I)V

    .line 376
    new-instance v5, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda7;

    move-object/from16 v10, p0

    invoke-direct {v5, v10, v15, v8, v1}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda7;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;[Ljava/lang/String;Landroid/widget/TextView;I)V

    invoke-virtual {v8, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 380
    new-instance v5, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda7;

    const/4 v6, 0x1

    invoke-direct {v5, v10, v3, v9, v6}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda7;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;[Ljava/lang/String;Landroid/widget/TextView;I)V

    invoke-virtual {v9, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 384
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v6, -0x2

    const/high16 v7, 0x3f800000    # 1.0f

    invoke-direct {v5, v1, v6, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v0, v8, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 386
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v5, v1, v6, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    const/high16 v1, 0x41000000    # 8.0f

    .line 388
    invoke-static {v13, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    iput v1, v5, Landroid/widget/LinearLayout$LayoutParams;->leftMargin:I

    .line 389
    invoke-virtual {v0, v9, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 390
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u6e05\u9664\u8303\u56f4"

    .line 391
    invoke-static {v13, v0, v2}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v0

    .line 392
    new-instance v1, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;

    const/4 v2, 0x1

    move-object v5, v1

    move-object v6, v15

    move-object v7, v3

    move-object/from16 v16, v15

    move-object v15, v10

    move v10, v2

    invoke-direct/range {v5 .. v10}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 398
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 400
    invoke-static {v13}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    const/high16 v1, 0x41400000    # 12.0f

    .line 401
    invoke-static {v13, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/4 v5, 0x0

    invoke-virtual {v0, v5, v2, v5, v5}, Landroid/view/View;->setPadding(IIII)V

    const-string v2, "\u542f\u7528\u8fd9\u4e2a\u95f9\u949f"

    .line 402
    iget v6, v14, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-static {v13, v2, v1, v6, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    const/high16 v2, 0x3f800000    # 1.0f

    const/4 v6, -0x2

    .line 0
    invoke-static {v5, v6, v2, v0, v1}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    .line 404
    iget-boolean v1, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    if-eqz v1, :cond_3e8

    const-string v2, "\u5df2\u5f00\u542f"

    goto :goto_3ea

    :cond_3e8
    const-string v2, "\u5173\u95ed"

    :goto_3ea
    invoke-static {v13, v2, v14, v1}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v1

    .line 405
    new-instance v2, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;

    const/4 v5, 0x1

    invoke-direct {v2, v15, v11, v1, v5}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;I)V

    invoke-virtual {v1, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 410
    invoke-virtual {v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 411
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    if-eqz v22, :cond_402

    const-string v0, "\u4fdd\u5b58\u95f9\u949f"

    goto :goto_404

    :cond_402
    const-string v0, "\u4fdd\u5b58\u4fee\u6539"

    .line 413
    :goto_404
    invoke-static {v13, v0, v14}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v9

    .line 414
    new-instance v10, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda4;

    move-object v0, v10

    move-object/from16 v1, p0

    move-object v2, v11

    move-object v6, v3

    move-object/from16 v3, p1

    move-object/from16 v5, v16

    move/from16 v7, v22

    move-object v8, v12

    invoke-direct/range {v0 .. v8}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/EditText;Landroid/widget/EditText;[Ljava/lang/String;[Ljava/lang/String;ZLcom/etherealnymph/courseflow/Sheet;)V

    invoke-virtual {v9, v10}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    if-nez v22, :cond_431

    const-string v0, "\u5220\u9664"

    .line 439
    invoke-static {v13, v0, v14}, Lcom/etherealnymph/courseflow/Ui;->dangerButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    .line 440
    new-instance v1, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/4 v2, 0x2

    invoke-direct {v1, v15, v11, v12, v2}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 448
    invoke-virtual {v12, v0, v9}, Lcom/etherealnymph/courseflow/Sheet;->actions(Landroid/widget/TextView;Landroid/widget/TextView;)V

    goto :goto_434

    .line 450
    :cond_431
    invoke-virtual {v12, v9}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    .line 452
    :goto_434
    invoke-virtual {v12}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method private group()Landroid/widget/LinearLayout;
    .registers 6

    .line 296
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    .line 297
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v2, p0, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget p0, p0, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v3, 0x3f800000    # 1.0f

    const/high16 v4, 0x41900000    # 18.0f

    invoke-static {v0, v2, p0, v3, v4}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object p0

    invoke-virtual {v1, p0}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/4 p0, 0x1

    .line 298
    invoke-virtual {v1, p0}, Landroid/view/View;->setClipToOutline(Z)V

    return-object v1
.end method

.method private static remainingText(J)Ljava/lang/String;
    .registers 12

    .line 163
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    sub-long/2addr p0, v0

    const-wide/16 v0, 0x0

    cmp-long v2, p0, v0

    if-gtz v2, :cond_e

    const-string p0, "\u6b63\u5728\u54cd\u94c3"

    return-object p0

    :cond_e
    const-wide/16 v2, 0x3e8

    .line 165
    div-long/2addr p0, v2

    const-wide/32 v2, 0x15180

    .line 166
    div-long v4, p0, v2

    .line 167
    rem-long v2, p0, v2

    const-wide/16 v6, 0xe10

    div-long/2addr v2, v6

    .line 168
    rem-long v6, p0, v6

    const-wide/16 v8, 0x3c

    div-long/2addr v6, v8

    .line 169
    rem-long/2addr p0, v8

    .line 170
    new-instance v8, Ljava/lang/StringBuilder;

    const-string v9, "\u8fd8\u6709 "

    invoke-direct {v8, v9}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    cmp-long v9, v4, v0

    if-lez v9, :cond_34

    .line 171
    invoke-virtual {v8, v4, v5}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v4, " \u5929 "

    invoke-virtual {v8, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    :cond_34
    if-gtz v9, :cond_3a

    cmp-long v0, v2, v0

    if-lez v0, :cond_42

    .line 172
    :cond_3a
    invoke-virtual {v8, v2, v3}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v0, " \u5c0f\u65f6 "

    invoke-virtual {v8, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 173
    :cond_42
    invoke-virtual {v8, v6, v7}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v0, " \u5206 "

    invoke-virtual {v8, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, p0, p1}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string p0, " \u79d2"

    invoke-virtual {v8, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 174
    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private section(Ljava/lang/String;)Landroid/widget/LinearLayout;
    .registers 7

    .line 116
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    const/high16 v2, 0x40000000    # 2.0f

    .line 117
    invoke-static {v0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-static {v0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/4 v4, 0x0

    invoke-virtual {v1, v3, v4, v2, v4}, Landroid/view/View;->setPadding(IIII)V

    .line 118
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {v0, p1, p0}, Lcom/etherealnymph/courseflow/Ui;->section(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object p0

    const/4 p1, -0x2

    const/high16 v0, 0x3f800000    # 1.0f

    .line 0
    invoke-static {v4, p1, v0, v1, p0}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    return-object v1
.end method

.method public static showTimetableFormat(Lcom/etherealnymph/courseflow/MainActivity;)V
    .registers 10

    .line 454
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v0

    .line 455
    new-instance v1, Lcom/etherealnymph/courseflow/Sheet;

    const-string v2, "\u8bfe\u7a0b\u8868 JSON"

    const-string v3, "schema: courseflow.timetable  \u00b7  version 1"

    invoke-direct {v1, p0, v0, v2, v3}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const-string v2, "\u5b57\u6bb5\u8bf4\u660e"

    const/high16 v3, 0x41500000    # 13.0f

    .line 456
    iget v4, v0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v5, 0x1

    invoke-static {p0, v2, v3, v4, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    .line 457
    invoke-virtual {v1, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v2, "termStartDate\uff1a\u7b2c\u4e00\u5468\u5f00\u59cb\u65e5\uff08\u4efb\u610f\u4e00\u5929\uff0c\u6309\u6240\u5728\u5468\u7684\u5468\u4e00\u8ba1\u7b97\uff09\ntimeSlots[].segments\uff1a\u4e00\u4e2a\u65f6\u95f4\u6bb5\u53ef\u5305\u542b\u591a\u4e2a\u5206\u6bb5\ncourses[].teachers\uff1a\u5b57\u7b26\u4e32\u6570\u7ec4\uff0c\u53ef\u591a\u4f4d\u6559\u5e08\nsessions[].dayOfWeek\uff1a1\u20137\uff0c\u5468\u4e00\u5230\u5468\u65e5\nsessions[].weekParity\uff1aall / odd / even"

    const/high16 v3, 0x41380000    # 11.5f

    .line 458
    iget v4, v0, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const/4 v6, 0x0

    invoke-static {p0, v2, v3, v4, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    const/high16 v3, 0x40400000    # 3.0f

    .line 465
    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    int-to-float v3, v3

    const/high16 v7, 0x3f800000    # 1.0f

    invoke-virtual {v2, v3, v7}, Landroid/widget/TextView;->setLineSpacing(FF)V

    const/high16 v3, 0x40e00000    # 7.0f

    .line 466
    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/high16 v7, 0x41200000    # 10.0f

    invoke-static {p0, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v2, v6, v3, v6, v7}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 467
    invoke-virtual {v1, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 469
    new-instance v2, Landroid/widget/TextView;

    invoke-direct {v2, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    .line 470
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v3

    invoke-virtual {v3}, Lcom/etherealnymph/courseflow/Store;->timetableJson()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const/4 v3, 0x2

    const/high16 v7, 0x41180000    # 9.5f

    .line 471
    invoke-virtual {v2, v3, v7}, Landroid/widget/TextView;->setTextSize(IF)V

    .line 472
    sget-object v3, Landroid/graphics/Typeface;->MONOSPACE:Landroid/graphics/Typeface;

    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;)V

    .line 473
    invoke-virtual {v2, v4}, Landroid/widget/TextView;->setTextColor(I)V

    .line 474
    iget v3, v0, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    const/high16 v4, 0x41400000    # 12.0f

    invoke-static {p0, v3, v4}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v3

    invoke-virtual {v2, v3}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 475
    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v2, v3, v7, v8, v4}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 476
    invoke-virtual {v2, v5}, Landroid/widget/TextView;->setTextIsSelectable(Z)V

    .line 477
    invoke-virtual {v2, v6}, Landroid/widget/TextView;->setHorizontallyScrolling(Z)V

    .line 478
    invoke-virtual {v1, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v2, "\u590d\u5236 JSON"

    .line 480
    invoke-static {p0, v2, v0}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v2

    .line 481
    new-instance v3, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda3;

    invoke-direct {v3, p0, v5}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    invoke-virtual {v2, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const-string v3, "\u5bfc\u51fa\u6587\u4ef6"

    .line 486
    invoke-static {p0, v3, v0}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    .line 487
    new-instance v3, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;

    const/4 v4, 0x4

    invoke-direct {v3, v1, p0, v4}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;-><init>(Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/MainActivity;I)V

    invoke-virtual {v0, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 491
    invoke-virtual {v1, v0, v2}, Lcom/etherealnymph/courseflow/Sheet;->actions(Landroid/widget/TextView;Landroid/widget/TextView;)V

    .line 492
    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method private themeOption(Ljava/lang/String;IZLjava/lang/String;)Landroid/widget/LinearLayout;
    .registers 15

    .line 187
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    const/16 v2, 0x11

    .line 188
    invoke-virtual {v1, v2}, Landroid/widget/LinearLayout;->setGravity(I)V

    const/high16 v3, 0x40c00000    # 6.0f

    .line 189
    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v5, 0x41600000    # 14.0f

    invoke-static {v0, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/high16 v6, 0x41880000    # 17.0f

    invoke-static {v0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v1, v4, v5, v3, v6}, Landroid/view/View;->setPadding(IIII)V

    const/16 v3, 0xe

    const/high16 v4, 0x41500000    # 13.0f

    .line 190
    iget-object v5, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const/4 v6, 0x0

    if-eqz p3, :cond_39

    iget v7, v5, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    iget v8, v5, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const v9, 0x3fa66666    # 1.3f

    invoke-static {v0, v7, v8, v9, v4}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v4

    goto :goto_48

    .line 191
    :cond_39
    invoke-static {v0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    int-to-float v4, v4

    iget v7, v5, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-static {v7, v3}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v7

    invoke-static {v0, v6, v4, v7}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v4

    .line 190
    :goto_48
    invoke-virtual {v1, v4}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    if-eqz p3, :cond_50

    .line 192
    iget v4, v5, Lcom/etherealnymph/courseflow/Palette;->primary:I

    goto :goto_52

    :cond_50
    iget v4, v5, Lcom/etherealnymph/courseflow/Palette;->faint:I

    :goto_52
    const/16 v7, 0x15

    invoke-static {v0, p2, v7, v4}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object p2

    invoke-virtual {v1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    if-eqz p3, :cond_60

    .line 193
    iget p2, v5, Lcom/etherealnymph/courseflow/Palette;->primary:I

    goto :goto_62

    :cond_60
    iget p2, v5, Lcom/etherealnymph/courseflow/Palette;->sub:I

    :goto_62
    const/high16 v4, 0x41400000    # 12.0f

    invoke-static {v0, p1, v4, p2, p3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    .line 194
    invoke-virtual {p1, v2}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 p2, 0x41100000    # 9.0f

    .line 195
    invoke-static {v0, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p2

    const/high16 p3, 0x40000000    # 2.0f

    invoke-static {v0, p3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {p1, v6, p2, v6, v2}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 196
    invoke-virtual {v1, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/4 p1, 0x1

    .line 197
    invoke-virtual {v1, p1}, Landroid/view/View;->setClickable(Z)V

    .line 198
    new-instance p1, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    invoke-direct {p1, p0, p4, v3}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v1, p1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 199
    new-instance p0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 p1, -0x2

    const/high16 p2, 0x3f800000    # 1.0f

    invoke-direct {p0, v6, p1, p2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 201
    invoke-static {v0, p3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p1

    invoke-static {v0, p3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p2

    invoke-virtual {p0, p1, v6, p2, v6}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 202
    invoke-virtual {v1, p0}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    return-object v1
.end method

.method private topLp(I)Landroid/widget/LinearLayout$LayoutParams;
    .registers 5

    .line 109
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v1, -0x1

    const/4 v2, -0x2

    invoke-direct {v0, v1, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 111
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    int-to-float p1, p1

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    iput p0, v0, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    return-object v0
.end method


# virtual methods
.method public final build()Landroid/view/View;
    .registers 25

    move-object/from16 v8, p0

    iget-object v9, v8, Lcom/etherealnymph/courseflow/AlarmScreen;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v0, v8, Lcom/etherealnymph/courseflow/AlarmScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v1, v8, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$classId:I

    const/high16 v2, 0x40400000    # 3.0f

    iget-object v10, v8, Lcom/etherealnymph/courseflow/AlarmScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/high16 v3, 0x41280000    # 10.5f

    const/high16 v4, 0x41900000    # 18.0f

    const/high16 v5, 0x3f800000    # 1.0f

    const/4 v6, -0x2

    const/4 v7, 0x0

    packed-switch v1, :pswitch_data_96c

    goto/16 :goto_3fd

    .line 36
    :pswitch_19
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    .line 37
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v11

    .line 38
    invoke-static {v10, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v10, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-static {v10, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v11, v12, v2, v4, v7}, Landroid/view/View;->setPadding(IIII)V

    .line 39
    invoke-virtual {v1, v11}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 41
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    .line 42
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    const-string v12, "\u95f9\u949f"

    .line 43
    invoke-static {v10, v12, v0}, Lcom/etherealnymph/courseflow/Ui;->eyebrow(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v13

    invoke-virtual {v4, v13}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 45
    iget-object v13, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v13, v13, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-virtual {v13}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v13

    move v14, v7

    :cond_4d
    :goto_4d
    invoke-interface {v13}, Ljava/util/Iterator;->hasNext()Z

    move-result v15

    if-eqz v15, :cond_60

    invoke-interface {v13}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v15

    check-cast v15, Lcom/etherealnymph/courseflow/Store$Alarm;

    iget-boolean v15, v15, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    if-eqz v15, :cond_4d

    add-int/lit8 v14, v14, 0x1

    goto :goto_4d

    .line 46
    :cond_60
    new-instance v13, Ljava/lang/StringBuilder;

    invoke-direct {v13}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v13, v14}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v14, " \u4e2a\u5df2\u5f00\u542f \u00b7 \u5230\u70b9\u63d0\u9192"

    invoke-virtual {v13, v14}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v13

    iget v14, v0, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v10, v13, v3, v14, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    const/high16 v13, 0x40000000    # 2.0f

    .line 47
    invoke-static {v10, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-virtual {v3, v7, v13, v7, v7}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 48
    invoke-virtual {v4, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 49
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v3, v7, v6, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v2, v4, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v3, 0x7f030006

    .line 50
    invoke-static {v10, v3, v14, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v3

    const-string v4, "\u8282\u5047\u65e5\u8bbe\u7f6e"

    .line 51
    invoke-virtual {v3, v4}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 52
    new-instance v4, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;

    invoke-direct {v4, v8, v7}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    invoke-virtual {v3, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 53
    invoke-virtual {v2, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const v3, 0x7f03001a

    .line 54
    iget v4, v0, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const/4 v13, 0x1

    invoke-static {v10, v3, v4, v0, v13}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v3

    const-string v15, "\u65b0\u5efa\u95f9\u949f"

    .line 55
    invoke-virtual {v3, v15}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 56
    new-instance v15, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;

    invoke-direct {v15, v8, v13}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    invoke-virtual {v3, v15}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 57
    invoke-virtual {v2, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 58
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v13, -0x1

    invoke-direct {v3, v13, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v11, v2, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 61
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->screenScroll(Lcom/etherealnymph/courseflow/MainActivity;)Landroid/widget/ScrollView;

    move-result-object v2

    .line 62
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    const/high16 v6, 0x41900000    # 18.0f

    .line 63
    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    const/high16 v13, 0x41000000    # 8.0f

    invoke-static {v10, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    const/high16 v15, 0x41e00000    # 28.0f

    invoke-static {v10, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-virtual {v3, v11, v13, v6, v15}, Landroid/view/View;->setPadding(IIII)V

    .line 64
    invoke-virtual {v2, v3}, Landroid/widget/ScrollView;->addView(Landroid/view/View;)V

    .line 65
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v11, -0x1

    invoke-direct {v6, v11, v7, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v1, v2, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 68
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Pickers;->canPostNotifications(Landroid/content/Context;)Z

    move-result v2

    const/high16 v5, 0x41400000    # 12.0f

    if-nez v2, :cond_15e

    .line 69
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    .line 70
    iget v6, v0, Lcom/etherealnymph/courseflow/Palette;->accentSoft:I

    const/high16 v11, 0x41500000    # 13.0f

    invoke-static {v10, v6, v11}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v6

    invoke-virtual {v2, v6}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 71
    invoke-static {v10, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    const/high16 v11, 0x41000000    # 8.0f

    invoke-static {v10, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-static {v10, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v10, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-virtual {v2, v6, v13, v5, v11}, Landroid/view/View;->setPadding(IIII)V

    const v5, 0x7f030005

    const/16 v6, 0x10

    .line 72
    iget v11, v0, Lcom/etherealnymph/courseflow/Palette;->accent:I

    invoke-static {v10, v5, v6, v11}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v5

    invoke-virtual {v2, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v5, "\u901a\u77e5\u672a\u5f00\u542f\uff0c\u95f9\u949f\u4e0d\u4f1a\u54cd"

    const/high16 v6, 0x41300000    # 11.0f

    .line 73
    invoke-static {v10, v5, v6, v14, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    const/high16 v6, 0x40e00000    # 7.0f

    .line 74
    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v5, v11, v7, v6, v7}, Landroid/widget/TextView;->setPadding(IIII)V

    const/high16 v6, 0x3f800000    # 1.0f

    const/4 v11, -0x2

    .line 0
    invoke-static {v7, v11, v6, v2, v5}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    const-string v5, "\u5f00\u542f"

    .line 77
    iget v6, v0, Lcom/etherealnymph/courseflow/Palette;->accent:I

    invoke-static {v10, v5, v6}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v5

    .line 78
    new-instance v6, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;

    const/4 v7, 0x2

    invoke-direct {v6, v8, v7}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    invoke-virtual {v5, v6}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 79
    invoke-virtual {v2, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 80
    invoke-virtual {v3, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 106
    :cond_15e
    iget-object v2, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v2

    const/4 v5, 0x0

    const-wide v6, 0x7fffffffffffffffL

    :cond_16c
    :goto_16c
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v11

    const-wide/16 v15, 0x0

    if-eqz v11, :cond_18f

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v11

    check-cast v11, Lcom/etherealnymph/courseflow/Store$Alarm;

    .line 107
    iget-boolean v13, v11, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    if-nez v13, :cond_17f

    goto :goto_16c

    .line 108
    :cond_17f
    invoke-static {v10, v11}, Lcom/etherealnymph/courseflow/Pickers;->nextTrigger(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)J

    move-result-wide v17

    cmp-long v13, v17, v15

    if-lez v13, :cond_16c

    cmp-long v13, v17, v6

    if-gez v13, :cond_16c

    move-object v5, v11

    move-wide/from16 v6, v17

    goto :goto_16c

    .line 114
    :cond_18f
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    .line 115
    iget v11, v0, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    const/high16 v13, 0x41900000    # 18.0f

    invoke-static {v10, v11, v13}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v11

    invoke-virtual {v2, v11}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v11, 0x41800000    # 16.0f

    .line 116
    invoke-static {v10, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    const/high16 v15, 0x41500000    # 13.0f

    move-object/from16 v16, v12

    invoke-static {v10, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v10, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {v10, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-virtual {v2, v13, v12, v11, v15}, Landroid/view/View;->setPadding(IIII)V

    .line 117
    new-instance v11, Landroid/widget/FrameLayout;

    invoke-direct {v11, v10}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    const/high16 v12, 0x41400000    # 12.0f

    .line 118
    invoke-static {v10, v4, v12}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v12

    invoke-virtual {v11, v12}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const v12, 0x7f030004

    const/16 v13, 0x15

    .line 119
    iget v15, v0, Lcom/etherealnymph/courseflow/Palette;->onPrimary:I

    invoke-static {v10, v12, v13, v15}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v12

    .line 120
    new-instance v13, Landroid/widget/FrameLayout$LayoutParams;

    const/high16 v15, 0x41a80000    # 21.0f

    move-object/from16 v19, v1

    invoke-static {v10, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-static {v10, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-direct {v13, v1, v15}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    const/16 v1, 0x11

    .line 121
    iput v1, v13, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 122
    invoke-virtual {v11, v12, v13}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 123
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v12, 0x42200000    # 40.0f

    invoke-static {v10, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-static {v10, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-direct {v1, v13, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v2, v11, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 124
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    const/high16 v11, 0x41300000    # 11.0f

    .line 125
    invoke-static {v10, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    const/4 v12, 0x0

    invoke-virtual {v1, v11, v12, v12, v12}, Landroid/view/View;->setPadding(IIII)V

    iget v11, v0, Lcom/etherealnymph/courseflow/Palette;->faint:I

    if-nez v5, :cond_227

    const-string v4, "\u6ca1\u6709\u5373\u5c06\u54cd\u94c3\u7684\u95f9\u949f"

    const/high16 v5, 0x41500000    # 13.0f

    const/4 v6, 0x1

    .line 127
    invoke-static {v10, v4, v5, v14, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    invoke-virtual {v1, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v4, "\u65b0\u5efa\u4e00\u4e2a\uff0c\u6216\u6253\u5f00\u5df2\u6709\u95f9\u949f"

    const/high16 v5, 0x41280000    # 10.5f

    .line 128
    invoke-static {v10, v4, v5, v11, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    invoke-virtual {v1, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/4 v4, 0x0

    move/from16 v20, v11

    goto :goto_294

    .line 130
    :cond_227
    invoke-static {v6, v7}, Lcom/etherealnymph/courseflow/Dates;->dueLabel(J)Ljava/lang/String;

    move-result-object v12

    new-instance v13, Ljava/lang/StringBuilder;

    const-string v15, "\u4e0b\u4e00\u4e2a\u95f9\u949f \u00b7 "

    invoke-direct {v13, v15}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v13, v12}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v12

    iget v13, v0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v15, 0x1

    move/from16 v20, v11

    const/high16 v11, 0x41600000    # 14.0f

    invoke-static {v10, v12, v11, v13, v15}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v11

    invoke-virtual {v1, v11}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 131
    iget-object v11, v5, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    invoke-virtual {v11}, Ljava/lang/String;->isEmpty()Z

    move-result v11

    if-eqz v11, :cond_252

    move-object/from16 v12, v16

    goto :goto_254

    :cond_252
    iget-object v12, v5, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    .line 132
    :goto_254
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Pickers;->modeLabel(Lcom/etherealnymph/courseflow/Store$Alarm;)Ljava/lang/String;

    move-result-object v5

    const-string v11, "  \u00b7  "

    .line 0
    invoke-static {v12, v11, v5}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    const/high16 v11, 0x41280000    # 10.5f

    const/4 v12, 0x0

    .line 131
    invoke-static {v10, v5, v11, v14, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    invoke-virtual {v1, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 134
    invoke-static {v6, v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->remainingText(J)Ljava/lang/String;

    move-result-object v5

    const/4 v13, 0x1

    invoke-static {v10, v5, v11, v4, v13}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    const/high16 v5, 0x40800000    # 4.0f

    .line 135
    invoke-static {v10, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-virtual {v4, v12, v5, v12, v12}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 136
    invoke-virtual {v1, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 137
    new-instance v5, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v11

    invoke-direct {v5, v11}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    .line 138
    new-instance v11, Lcom/etherealnymph/courseflow/AlarmScreen$1;

    invoke-direct {v11, v4, v6, v7, v5}, Lcom/etherealnymph/courseflow/AlarmScreen$1;-><init>(Landroid/widget/TextView;JLandroid/os/Handler;)V

    .line 145
    new-instance v4, Lcom/etherealnymph/courseflow/AlarmScreen$2;

    invoke-direct {v4, v5, v11, v12}, Lcom/etherealnymph/courseflow/AlarmScreen$2;-><init>(Landroid/os/Handler;Ljava/lang/Object;I)V

    invoke-virtual {v2, v4}, Landroid/view/View;->addOnAttachStateChangeListener(Landroid/view/View$OnAttachStateChangeListener;)V

    move v4, v12

    .line 157
    :goto_294
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v6, 0x3f800000    # 1.0f

    const/4 v7, -0x2

    invoke-direct {v5, v4, v7, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v2, v1, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 83
    invoke-virtual {v3, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/16 v1, 0xc

    .line 84
    invoke-static {v10, v1}, Lcom/etherealnymph/courseflow/Ui;->spacer(Lcom/etherealnymph/courseflow/MainActivity;I)Landroid/view/View;

    move-result-object v1

    invoke-virtual {v3, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 85
    new-instance v1, Ljava/util/ArrayList;

    iget-object v2, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-direct {v1, v2}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    .line 86
    new-instance v2, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;

    const/4 v4, 0x4

    invoke-direct {v2, v4}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;-><init>(I)V

    invoke-static {v2}, Ljava/util/Comparator;->comparingInt(Ljava/util/function/ToIntFunction;)Ljava/util/Comparator;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/util/ArrayList;->sort(Ljava/util/Comparator;)V

    .line 87
    invoke-virtual {v1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v2

    if-eqz v2, :cond_300

    const v1, 0x7f030004

    const-string v2, "\u8fd8\u6ca1\u6709\u95f9\u949f"

    const-string v4, "\u95f9\u949f\u53ef\u4ee5\u6309\u5de5\u4f5c\u65e5\u3001\u975e\u5de5\u4f5c\u65e5\u6216\u81ea\u5b9a\u4e49\u65e5\u671f\u54cd\u94c3\u3002"

    .line 88
    invoke-static {v10, v1, v2, v4, v0}, Lcom/etherealnymph/courseflow/Ui;->emptyState(Lcom/etherealnymph/courseflow/MainActivity;ILjava/lang/String;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/LinearLayout;

    move-result-object v1

    invoke-virtual {v3, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v1, "\u521b\u5efa\u7b2c\u4e00\u4e2a\u95f9\u949f"

    .line 90
    invoke-static {v10, v1, v0}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    .line 91
    new-instance v1, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;

    const/4 v2, 0x3

    invoke-direct {v1, v8, v2}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 92
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v2, 0x433e0000    # 190.0f

    .line 93
    invoke-static {v10, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/4 v4, -0x2

    invoke-direct {v1, v2, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/4 v2, 0x1

    .line 94
    iput v2, v1, Landroid/widget/LinearLayout$LayoutParams;->gravity:I

    const/high16 v2, 0x40800000    # 4.0f

    .line 95
    invoke-static {v10, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    iput v2, v1, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 96
    invoke-virtual {v3, v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    goto/16 :goto_3fc

    .line 98
    :cond_300
    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_304
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_3fc

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Alarm;

    .line 185
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    .line 186
    iget v5, v0, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v6, v0, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v7, 0x41900000    # 18.0f

    const/high16 v9, 0x3f800000    # 1.0f

    invoke-static {v10, v5, v6, v9, v7}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v5

    invoke-virtual {v4, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v5, 0x41600000    # 14.0f

    .line 187
    invoke-static {v10, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    const/high16 v6, 0x41300000    # 11.0f

    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    const/high16 v9, 0x41400000    # 12.0f

    invoke-static {v10, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v4, v5, v7, v9, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 188
    iget-boolean v5, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    if-nez v5, :cond_346

    const v5, 0x3f147ae1    # 0.58f

    invoke-virtual {v4, v5}, Landroid/view/View;->setAlpha(F)V

    .line 189
    :cond_346
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    .line 190
    sget-object v6, Ljava/util/Locale;->CHINA:Ljava/util/Locale;

    iget v7, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    invoke-static {v7}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v7

    iget v9, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    invoke-static {v9}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v9

    filled-new-array {v7, v9}, [Ljava/lang/Object;

    move-result-object v7

    const-string v9, "%02d:%02d"

    invoke-static {v6, v9, v7}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v6

    const/high16 v7, 0x41c80000    # 25.0f

    iget v9, v0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v11, 0x1

    invoke-static {v10, v6, v7, v9, v11}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v6

    .line 192
    invoke-virtual {v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 193
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Pickers;->modeLabel(Lcom/etherealnymph/courseflow/Store$Alarm;)Ljava/lang/String;

    move-result-object v6

    const/high16 v7, 0x41180000    # 9.5f

    const/4 v9, 0x0

    move/from16 v12, v20

    invoke-static {v10, v6, v7, v12, v9}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v6

    .line 194
    invoke-virtual {v6, v11}, Landroid/widget/TextView;->setMaxLines(I)V

    .line 195
    invoke-virtual {v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 196
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v7, 0x3f800000    # 1.0f

    const/4 v11, -0x2

    invoke-direct {v6, v9, v11, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v4, v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 198
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    const v6, 0x800005

    .line 199
    invoke-virtual {v5, v6}, Landroid/widget/LinearLayout;->setGravity(I)V

    .line 200
    iget-boolean v6, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    if-eqz v6, :cond_39d

    const-string v7, "\u5df2\u5f00\u542f"

    goto :goto_39f

    :cond_39d
    const-string v7, "\u5173\u95ed"

    :goto_39f
    invoke-static {v10, v7, v0, v6}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v6

    .line 201
    new-instance v7, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda1;

    const/4 v9, 0x0

    invoke-direct {v7, v8, v2, v9}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;I)V

    invoke-virtual {v6, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 207
    invoke-virtual {v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 208
    iget-boolean v6, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    if-eqz v6, :cond_3b8

    invoke-static {v10, v2}, Lcom/etherealnymph/courseflow/Pickers;->nextTrigger(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)J

    move-result-wide v6

    goto :goto_3ba

    :cond_3b8
    const-wide/16 v6, 0x0

    :goto_3ba
    const-wide/16 v13, 0x0

    cmp-long v9, v6, v13

    if-lez v9, :cond_3d7

    .line 210
    invoke-static {v6, v7}, Lcom/etherealnymph/courseflow/Dates;->dueLabel(J)Ljava/lang/String;

    move-result-object v6

    const/high16 v7, 0x41100000    # 9.0f

    const/4 v9, 0x0

    invoke-static {v10, v6, v7, v12, v9}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v6

    const/high16 v7, 0x40800000    # 4.0f

    .line 211
    invoke-static {v10, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v6, v9, v7, v9, v9}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 212
    invoke-virtual {v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 214
    :cond_3d7
    invoke-virtual {v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/4 v5, 0x1

    .line 215
    invoke-virtual {v4, v5}, Landroid/view/View;->setClickable(Z)V

    .line 216
    new-instance v6, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda1;

    invoke-direct {v6, v8, v2, v5}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;I)V

    invoke-virtual {v4, v6}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 178
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v5, -0x1

    const/4 v6, -0x2

    invoke-direct {v2, v5, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v5, 0x41100000    # 9.0f

    .line 180
    invoke-static {v10, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    iput v5, v2, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 98
    invoke-virtual {v3, v4, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    move/from16 v20, v12

    goto/16 :goto_304

    :cond_3fc
    :goto_3fc
    return-object v19

    .line 37
    :goto_3fd
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->screenScroll(Lcom/etherealnymph/courseflow/MainActivity;)Landroid/widget/ScrollView;

    move-result-object v11

    .line 38
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v12

    const/high16 v1, 0x41a00000    # 20.0f

    .line 39
    invoke-static {v10, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/high16 v3, 0x41000000    # 8.0f

    invoke-static {v10, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-static {v10, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/high16 v4, 0x42080000    # 34.0f

    invoke-static {v10, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v12, v2, v3, v1, v4}, Landroid/view/View;->setPadding(IIII)V

    .line 40
    invoke-virtual {v11, v12}, Landroid/widget/ScrollView;->addView(Landroid/view/View;)V

    const-string v13, "\u8bbe\u7f6e"

    .line 42
    invoke-static {v10, v13, v0}, Lcom/etherealnymph/courseflow/Ui;->eyebrow(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v1

    invoke-virtual {v12, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 126
    iget-object v1, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 127
    iget-object v2, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v2, Ljava/lang/String;

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v2

    if-nez v2, :cond_43a

    const/4 v3, 0x0

    goto :goto_442

    .line 128
    :cond_43a
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v3

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Dates;->weekOf(Ljava/time/LocalDate;Ljava/time/LocalDate;)I

    move-result v3

    :goto_442
    if-nez v2, :cond_44d

    .line 129
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v2

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v2

    goto :goto_464

    :cond_44d
    const/4 v4, 0x1

    .line 130
    invoke-static {v4, v3}, Ljava/lang/Math;->max(II)I

    move-result v4

    .line 38
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v2

    int-to-long v4, v4

    const-wide/16 v6, 0x1

    sub-long/2addr v4, v6

    const-wide/16 v6, 0x0

    invoke-static {v6, v7, v4, v5}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v4

    invoke-virtual {v2, v4, v5}, Ljava/time/LocalDate;->plusWeeks(J)Ljava/time/LocalDate;

    move-result-object v2

    .line 132
    :goto_464
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    .line 133
    new-instance v5, Landroid/graphics/drawable/GradientDrawable;

    sget-object v6, Landroid/graphics/drawable/GradientDrawable$Orientation;->TL_BR:Landroid/graphics/drawable/GradientDrawable$Orientation;

    iget v7, v0, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    iget v14, v0, Lcom/etherealnymph/courseflow/Palette;->surface:I

    filled-new-array {v7, v14}, [I

    move-result-object v7

    invoke-direct {v5, v6, v7}, Landroid/graphics/drawable/GradientDrawable;-><init>(Landroid/graphics/drawable/GradientDrawable$Orientation;[I)V

    const/high16 v6, 0x41b00000    # 22.0f

    .line 135
    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    int-to-float v6, v6

    invoke-virtual {v5, v6}, Landroid/graphics/drawable/GradientDrawable;->setCornerRadius(F)V

    const/high16 v6, 0x3f800000    # 1.0f

    .line 136
    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    iget v7, v0, Lcom/etherealnymph/courseflow/Palette;->line:I

    invoke-virtual {v5, v6, v7}, Landroid/graphics/drawable/GradientDrawable;->setStroke(II)V

    .line 137
    invoke-virtual {v4, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v5, 0x41880000    # 17.0f

    .line 138
    invoke-static {v10, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    const/high16 v7, 0x41700000    # 15.0f

    invoke-static {v10, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v10, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v10, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v4, v6, v14, v5, v7}, Landroid/view/View;->setPadding(IIII)V

    .line 140
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    .line 141
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v6

    .line 142
    iget-object v7, v1, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    iget v14, v0, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const/4 v15, 0x1

    move-object/from16 v16, v13

    const/high16 v13, 0x41500000    # 13.0f

    invoke-static {v10, v7, v13, v14, v15}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v7

    invoke-virtual {v6, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    if-lez v3, :cond_4d4

    .line 143
    new-instance v7, Ljava/lang/StringBuilder;

    const-string v13, "\u7b2c "

    invoke-direct {v7, v13}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v7, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v13, " \u5468"

    invoke-virtual {v7, v13}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v7

    goto :goto_4db

    :cond_4d4
    if-nez v3, :cond_4d9

    const-string v7, "\u5b66\u671f\u5c1a\u672a\u5f00\u59cb"

    goto :goto_4db

    :cond_4d9
    const-string v7, "\u5b66\u671f\u5df2\u7ed3\u675f"

    :goto_4db
    const/high16 v13, 0x41f00000    # 30.0f

    .line 144
    iget v14, v0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v15, 0x1

    invoke-static {v10, v7, v13, v14, v15}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v7

    const/high16 v13, 0x40800000    # 4.0f

    .line 145
    invoke-static {v10, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    const/4 v15, 0x0

    invoke-virtual {v7, v15, v13, v15, v15}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 146
    invoke-virtual {v6, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 147
    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v1, Ljava/lang/String;

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->weekRange(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v2

    new-instance v7, Ljava/lang/StringBuilder;

    const-string v13, "\u7b2c\u4e00\u5468 \u00b7 "

    invoke-direct {v7, v13}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v7, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v13, "  \u00b7  "

    invoke-virtual {v7, v13}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    iget v15, v0, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/high16 v2, 0x41300000    # 11.0f

    const/4 v7, 0x0

    invoke-static {v10, v1, v2, v15, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    invoke-virtual {v6, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 149
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v2, 0x3f800000    # 1.0f

    move-object/from16 v17, v11

    const/4 v11, -0x2

    invoke-direct {v1, v7, v11, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v5, v6, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v1, "\u7f16\u8f91"

    const/4 v2, 0x1

    .line 151
    invoke-static {v10, v1, v0, v2}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v1

    .line 152
    new-instance v2, Lcom/etherealnymph/courseflow/AlarmActivity$$ExternalSyntheticLambda0;

    const/4 v6, 0x2

    invoke-direct {v2, v6, v8}, Lcom/etherealnymph/courseflow/AlarmActivity$$ExternalSyntheticLambda0;-><init>(ILjava/lang/Object;)V

    invoke-virtual {v1, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 153
    invoke-virtual {v5, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 154
    invoke-virtual {v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/16 v1, 0x14

    .line 157
    invoke-static {v1, v3}, Ljava/lang/Math;->min(II)I

    move-result v1

    invoke-static {v7, v1}, Ljava/lang/Math;->max(II)I

    move-result v1

    .line 158
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const/16 v3, 0xa

    .line 159
    invoke-static {v14, v3}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v3

    const/high16 v5, 0x40400000    # 3.0f

    invoke-static {v10, v3, v5}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v3

    invoke-virtual {v2, v3}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 160
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v6, 0x40a00000    # 5.0f

    .line 161
    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    const/4 v7, -0x1

    invoke-direct {v3, v7, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v6, 0x41600000    # 14.0f

    .line 162
    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    iput v6, v3, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 163
    new-instance v6, Landroid/view/View;

    invoke-direct {v6, v10}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 164
    iget v11, v0, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-static {v10, v11, v5}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v5

    invoke-virtual {v6, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 165
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    int-to-float v11, v1

    const/4 v14, 0x0

    invoke-direct {v5, v14, v7, v11}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v2, v6, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 167
    new-instance v5, Landroid/view/View;

    invoke-direct {v5, v10}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    rsub-int/lit8 v1, v1, 0x14

    int-to-float v1, v1

    invoke-direct {v6, v14, v7, v1}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v2, v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 169
    invoke-virtual {v4, v2, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const/16 v1, 0x8

    .line 44
    invoke-direct {v8, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->topLp(I)Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v1

    invoke-virtual {v12, v4, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v1, "\u5916\u89c2"

    .line 46
    invoke-direct {v8, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->section(Ljava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v1

    const/16 v2, 0x18

    invoke-direct {v8, v2}, Lcom/etherealnymph/courseflow/AlarmScreen;->topLp(I)Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v2

    invoke-virtual {v12, v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 176
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    .line 177
    iget v2, v0, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v0, v0, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v3, 0x41900000    # 18.0f

    const/high16 v4, 0x3f800000    # 1.0f

    invoke-static {v10, v2, v0, v4, v3}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v0

    invoke-virtual {v1, v0}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v0, 0x41000000    # 8.0f

    .line 178
    invoke-static {v10, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-static {v10, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-static {v10, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {v10, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-virtual {v1, v2, v3, v4, v0}, Landroid/view/View;->setPadding(IIII)V

    .line 179
    iget-object v0, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->theme:Ljava/lang/String;

    const-string v2, "system"

    if-nez v0, :cond_5e3

    move-object v0, v2

    .line 180
    :cond_5e3
    invoke-virtual {v2, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    const-string v4, "\u8ddf\u968f\u7cfb\u7edf"

    const v5, 0x7f03001c

    invoke-direct {v8, v4, v5, v3, v2}, Lcom/etherealnymph/courseflow/AlarmScreen;->themeOption(Ljava/lang/String;IZLjava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v2

    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v2, "light"

    .line 181
    invoke-virtual {v2, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    const-string v4, "\u65e5\u95f4"

    const v5, 0x7f030020

    invoke-direct {v8, v4, v5, v3, v2}, Lcom/etherealnymph/courseflow/AlarmScreen;->themeOption(Ljava/lang/String;IZLjava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v2

    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v2, "dark"

    .line 182
    invoke-virtual {v2, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    const-string v3, "\u591c\u95f4"

    const v4, 0x7f030014

    invoke-direct {v8, v3, v4, v0, v2}, Lcom/etherealnymph/courseflow/AlarmScreen;->themeOption(Ljava/lang/String;IZLjava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v1, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/16 v11, 0x9

    .line 47
    invoke-direct {v8, v11}, Lcom/etherealnymph/courseflow/AlarmScreen;->topLp(I)Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v0

    invoke-virtual {v12, v1, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 48
    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->group()Landroid/widget/LinearLayout;

    move-result-object v14

    const v2, 0x7f03001c

    const-string v3, "\u663e\u793a\u8bbe\u7f6e"

    const-string v4, "\u5b57\u4f53\u5927\u5c0f\u3001\u9ed8\u8ba4\u7a97\u53e3\u5927\u5c0f"

    const/4 v5, 0x0

    const/16 v18, 0x0

    .line 49
    new-instance v7, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    const/4 v0, 0x0

    invoke-direct {v7, v8, v0}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    const/4 v6, 0x0

    move-object/from16 v0, p0

    move-object v1, v14

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 51
    invoke-direct {v8, v11}, Lcom/etherealnymph/courseflow/AlarmScreen;->topLp(I)Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v0

    invoke-virtual {v12, v14, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v0, "\u8bfe\u7a0b\u8868"

    .line 53
    invoke-direct {v8, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;->section(Ljava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v0

    const/16 v1, 0x18

    invoke-direct {v8, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->topLp(I)Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v1

    invoke-virtual {v12, v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 209
    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->group()Landroid/widget/LinearLayout;

    move-result-object v14

    const v2, 0x7f030006

    const-string v3, "\u5b66\u671f\u4e0e\u7b2c\u4e00\u5468"

    .line 210
    iget-object v0, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v0, Ljava/lang/String;

    .line 0
    invoke-static {v1, v13, v0}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 210
    new-instance v7, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    const/16 v0, 0x8

    invoke-direct {v7, v8, v0}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    const/4 v13, 0x0

    const/16 v19, 0x0

    const/16 v20, 0x0

    const/16 v21, 0x0

    move-object/from16 v0, p0

    move-object v1, v14

    move-object/from16 v5, v21

    move/from16 v6, v19

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 213
    invoke-direct {v8, v14}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f03000b

    const-string v3, "\u65f6\u95f4\u6bb5"

    .line 214
    iget-object v0, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    .line 215
    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v0, " \u4e2a\u65f6\u95f4\u6bb5 \u00b7 \u652f\u6301\u5206\u6bb5\u65f6\u95f4"

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    new-instance v7, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    invoke-direct {v7, v8, v11}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    const/16 v22, 0x0

    const/16 v23, 0x0

    move-object/from16 v0, p0

    move-object v1, v14

    .line 214
    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 217
    invoke-direct {v8, v14}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f03000d

    const-string v3, "\u5bfc\u5165\u8bfe\u7a0b\u8868"

    const-string v4, "\u4ece JSON \u6587\u4ef6\u66ff\u6362\u5f53\u524d\u8bfe\u7a0b\u8868"

    .line 219
    new-instance v7, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;

    const/16 v0, 0x8

    invoke-direct {v7, v10, v0}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    move-object/from16 v0, p0

    move-object/from16 v5, v20

    move/from16 v6, v23

    .line 218
    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 220
    invoke-direct {v8, v14}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f030023

    const-string v3, "\u5bfc\u51fa\u8bfe\u7a0b\u8868"

    const-string v4, "\u751f\u6210\u53ef\u7f16\u8f91\u3001\u53ef\u5907\u4efd\u7684 JSON \u6587\u4ef6"

    .line 222
    new-instance v7, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;

    invoke-direct {v7, v10, v11}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    move-object v5, v13

    move/from16 v6, v22

    .line 221
    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 223
    invoke-direct {v8, v14}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f030010

    const-string v3, "JSON \u683c\u5f0f"

    const-string v4, "\u67e5\u770b\u5b57\u6bb5\u8bf4\u660e\u4e0e\u5b8c\u6574\u793a\u4f8b"

    .line 224
    new-instance v7, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    const/16 v13, 0xa

    invoke-direct {v7, v8, v13}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    const/16 v19, 0x0

    move-object/from16 v5, v19

    move/from16 v6, v18

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 226
    invoke-direct {v8, v14}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f030006

    const-string v3, "\u8f7d\u5165\u5185\u7f6e\u8bfe\u8868"

    const-string v4, "\u793a\u4f8b\u8bfe\u8868 \u00b7 11 \u8282\u4f5c\u606f"

    const/4 v6, 0x0

    .line 228
    new-instance v7, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;

    invoke-direct {v7, v10, v13}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    .line 227
    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 54
    invoke-direct {v8, v11}, Lcom/etherealnymph/courseflow/AlarmScreen;->topLp(I)Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v0

    invoke-virtual {v12, v14, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v0, "\u7b14\u8bb0\u4e0e\u5f85\u529e"

    .line 56
    invoke-direct {v8, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;->section(Ljava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v0

    const/16 v1, 0x18

    invoke-direct {v8, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->topLp(I)Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v1

    invoke-virtual {v12, v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 233
    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->group()Landroid/widget/LinearLayout;

    move-result-object v13

    .line 234
    iget-object v0, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez v0, :cond_730

    const/4 v0, 0x0

    goto :goto_736

    :cond_730
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v0

    :goto_736
    move v14, v0

    const v2, 0x7f030023

    const-string v3, "\u5bfc\u51fa\u7b14\u8bb0\u4e0e\u5f85\u529e"

    const-string v4, "\u666e\u901a\u5185\u5bb9\u660e\u6587\uff0c\u79c1\u5bc6\u5185\u5bb9\u4ee5\u5bc6\u6587\u5907\u4efd"

    const/16 v18, 0x0

    const/16 v19, 0x0

    .line 236
    new-instance v7, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;

    const/4 v0, 0x5

    invoke-direct {v7, v10, v0}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    const/4 v5, 0x0

    const/4 v6, 0x0

    move-object/from16 v0, p0

    move-object v1, v13

    .line 235
    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 237
    invoke-direct {v8, v13}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f03000d

    const-string v3, "\u5bfc\u5165\u7b14\u8bb0\u4e0e\u5f85\u529e"

    const-string v4, "\u652f\u6301\u5408\u5e76\u6216\u66ff\u6362"

    .line 239
    new-instance v7, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;

    const/4 v0, 0x6

    invoke-direct {v7, v10, v0}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    move-object/from16 v0, p0

    move-object/from16 v5, v18

    move/from16 v6, v19

    .line 238
    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 240
    invoke-direct {v8, v13}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f03001e

    const-string v3, "\u79c1\u5bc6\u7b14\u8bb0"

    .line 242
    iget-object v0, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez v0, :cond_77a

    const-string v0, "\u5c1a\u672a\u8bbe\u7f6e\u5bc6\u7801"

    goto :goto_78d

    :cond_77a
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "\u5df2\u52a0\u5bc6 "

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, v14}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v1, " \u6761\uff0c\u9700\u8981\u5bc6\u7801\u67e5\u770b"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    :goto_78d
    move-object v4, v0

    .line 243
    iget-object v0, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez v0, :cond_797

    move-object/from16 v5, v16

    goto :goto_79a

    :cond_797
    const-string v0, "\u67e5\u770b"

    move-object v5, v0

    :goto_79a
    new-instance v7, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    const/4 v0, 0x6

    invoke-direct {v7, v8, v0}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    const/4 v14, 0x0

    move-object/from16 v0, p0

    move-object v1, v13

    move v6, v14

    .line 241
    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 247
    invoke-direct {v8, v13}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f030013

    const-string v3, "\u5f55\u97f3\u4fdd\u5b58\u76ee\u5f55"

    .line 248
    iget-object v0, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->recordingDir:Ljava/lang/String;

    new-instance v1, Ljava/lang/StringBuilder;

    const-string v4, "\u65b0\u5f55\u97f3\u4fdd\u5b58\u5230\u624b\u673a\u7684 "

    invoke-direct {v1, v4}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    new-instance v7, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    const/4 v6, 0x7

    invoke-direct {v7, v8, v6}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    const/16 v16, 0x0

    move-object/from16 v0, p0

    move-object v1, v13

    move-object/from16 v5, v16

    move v11, v6

    move v6, v14

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 251
    invoke-direct {v8, v13}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f03000d

    const-string v3, "\u5bfc\u5165\u5f85\u529e\u6e05\u5355"

    const-string v4, "\u652f\u6301 todo_list JSON \u5e76\u81ea\u52a8\u8bc6\u522b\u65f6\u95f4"

    .line 253
    new-instance v7, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;

    invoke-direct {v7, v10, v11}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    const/4 v11, 0x0

    .line 252
    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    const/16 v0, 0x9

    .line 57
    invoke-direct {v8, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;->topLp(I)Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v1

    invoke-virtual {v12, v13, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v0, "\u63d0\u9192\u4e0e\u8bb0\u5f55"

    .line 59
    invoke-direct {v8, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;->section(Ljava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v0

    const/16 v1, 0x18

    invoke-direct {v8, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->topLp(I)Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v1

    invoke-virtual {v12, v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 258
    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->group()Landroid/widget/LinearLayout;

    move-result-object v13

    .line 259
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Pickers;->canPostNotifications(Landroid/content/Context;)Z

    move-result v14

    .line 260
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Pickers;->canScheduleExact(Landroid/content/Context;)Z

    move-result v19

    const v2, 0x7f030004

    const-string v3, "\u95f9\u949f"

    const-string v4, "\u5de5\u4f5c\u65e5 / \u975e\u5de5\u4f5c\u65e5 / \u81ea\u5b9a\u4e49\u65e5\u671f"

    const/16 v20, 0x0

    const/16 v21, 0x0

    .line 261
    new-instance v7, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    const/4 v0, 0x4

    invoke-direct {v7, v8, v0}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    move-object/from16 v0, p0

    move-object v1, v13

    move v6, v11

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 264
    invoke-direct {v8, v13}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f030006

    const-string v3, "\u8282\u5047\u65e5\u4e0e\u8c03\u4f11"

    .line 265
    iget-object v0, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    .line 266
    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v0, " \u6761\u81ea\u5b9a\u4e49\u65e5\u671f \u00b7 \u652f\u6301 JSON \u5bfc\u5165"

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    new-instance v7, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    const/4 v0, 0x5

    invoke-direct {v7, v8, v0}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    move-object/from16 v0, p0

    move-object v1, v13

    move-object/from16 v5, v20

    move/from16 v6, v21

    .line 265
    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 268
    invoke-direct {v8, v13}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f030005

    const-string v3, "\u901a\u77e5\u6743\u9650"

    if-eqz v14, :cond_861

    const-string v0, "\u5df2\u5f00\u542f\uff0c\u4f1a\u663e\u793a\u5f85\u529e\u63d0\u9192"

    goto :goto_863

    :cond_861
    const-string v0, "\u672a\u5f00\u542f\uff0c\u5230\u70b9\u4e0d\u4f1a\u5f39\u7a97"

    :goto_863
    move-object v4, v0

    if-eqz v14, :cond_869

    const-string v0, "\u5df2\u5f00\u542f"

    goto :goto_86b

    :cond_869
    const-string v0, "\u53bb\u5f00\u542f"

    :goto_86b
    move-object v5, v0

    xor-int/lit8 v6, v14, 0x1

    .line 271
    new-instance v7, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;

    const/4 v0, 0x2

    invoke-direct {v7, v10, v0}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    move-object/from16 v0, p0

    move-object v1, v13

    .line 269
    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 272
    invoke-direct {v8, v13}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f03000b

    const-string v3, "\u7cbe\u786e\u63d0\u9192"

    if-eqz v19, :cond_887

    const-string v0, "\u5df2\u5141\u8bb8\u5728\u51c6\u786e\u65f6\u95f4\u63d0\u9192"

    goto :goto_889

    :cond_887
    const-string v0, "\u672a\u6388\u6743\uff0c\u63d0\u9192\u53ef\u80fd\u7a0d\u6709\u5ef6\u8fdf"

    :goto_889
    move-object v4, v0

    if-eqz v19, :cond_88f

    const-string v0, "\u5df2\u5141\u8bb8"

    goto :goto_891

    :cond_88f
    const-string v0, "\u53bb\u8bbe\u7f6e"

    :goto_891
    move-object v5, v0

    const/4 v9, 0x0

    .line 275
    new-instance v7, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;

    const/4 v11, 0x3

    invoke-direct {v7, v10, v11}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    const/4 v6, 0x0

    move-object/from16 v0, p0

    move-object v1, v13

    .line 273
    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 276
    invoke-direct {v8, v13}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f03001f

    const-string v3, "\u53d1\u9001\u6d4b\u8bd5\u901a\u77e5"

    const-string v4, "\u68c0\u67e5\u901a\u77e5\u6e20\u9053\u4e0e\u6743\u9650\u662f\u5426\u6b63\u5e38"

    const/4 v5, 0x0

    .line 278
    new-instance v7, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;

    const/4 v0, 0x4

    invoke-direct {v7, v10, v0}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    move-object/from16 v0, p0

    move v6, v9

    .line 277
    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    const/16 v0, 0x9

    .line 60
    invoke-direct {v8, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;->topLp(I)Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v1

    invoke-virtual {v12, v13, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v0, "\u5173\u4e8e"

    .line 62
    invoke-direct {v8, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;->section(Ljava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v0

    const/16 v1, 0x18

    invoke-direct {v8, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->topLp(I)Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v1

    invoke-virtual {v12, v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 283
    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->group()Landroid/widget/LinearLayout;

    move-result-object v9

    const v2, 0x7f030010

    const-string v3, "\u7248\u672c"

    const-string v4, "\u65f6\u5c7f Next 1.3.0"

    const-string v5, "Android 14"

    const/4 v13, 0x0

    .line 284
    new-instance v7, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    const/4 v0, 0x1

    invoke-direct {v7, v8, v0}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    const/4 v6, 0x0

    move-object/from16 v0, p0

    move-object v1, v9

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 286
    invoke-direct {v8, v9}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f03001e

    const-string v3, "\u6570\u636e\u4e0e\u9690\u79c1"

    const-string v4, "\u6240\u6709\u6570\u636e\u4fdd\u5b58\u5728\u672c\u673a\uff0c\u65e0\u7f51\u7edc\u6743\u9650"

    const/4 v14, 0x0

    .line 287
    new-instance v7, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    const/4 v0, 0x2

    invoke-direct {v7, v8, v0}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    const/4 v5, 0x0

    move-object/from16 v0, p0

    move v6, v13

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    .line 289
    invoke-direct {v8, v9}, Lcom/etherealnymph/courseflow/AlarmScreen;->addDivider(Landroid/widget/LinearLayout;)V

    const v2, 0x7f030022

    const-string v3, "\u6e05\u7a7a\u5168\u90e8\u6570\u636e"

    const-string v4, "\u8bfe\u7a0b\u3001\u7b14\u8bb0\u3001\u5f85\u529e\u4e0e\u79c1\u5bc6\u7a7a\u95f4\u90fd\u4f1a\u88ab\u5220\u9664"

    const/4 v6, 0x1

    .line 290
    new-instance v7, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;

    invoke-direct {v7, v8, v11}, Lcom/etherealnymph/courseflow/SettingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V

    move-object v5, v14

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen;->addRow(Landroid/widget/LinearLayout;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    const/16 v0, 0x9

    .line 63
    invoke-direct {v8, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;->topLp(I)Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v0

    invoke-virtual {v12, v9, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    invoke-static {v12}, Lcom/etherealnymph/AuthorLink;->addTo(Landroid/widget/LinearLayout;)V

    const-string v0, ""

    const/high16 v1, 0x41280000    # 10.5f

    const/4 v2, 0x0

    .line 76
    invoke-static {v10, v0, v1, v15, v2}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/16 v1, 0x11

    .line 77
    invoke-virtual {v0, v1}, Landroid/widget/TextView;->setGravity(I)V

    .line 78
    new-instance v3, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v4

    invoke-direct {v3, v4}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    const/4 v4, 0x1

    new-array v5, v4, [Ljava/lang/Runnable;

    .line 80
    new-instance v6, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;

    invoke-direct {v6, v8, v0, v3, v5}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/AlarmScreen;Landroid/widget/TextView;Landroid/os/Handler;[Ljava/lang/Runnable;)V

    aput-object v6, v5, v2

    .line 93
    new-instance v6, Lcom/etherealnymph/courseflow/AlarmScreen$2;

    invoke-direct {v6, v3, v5, v4}, Lcom/etherealnymph/courseflow/AlarmScreen$2;-><init>(Landroid/os/Handler;Ljava/lang/Object;I)V

    invoke-virtual {v0, v6}, Landroid/view/View;->addOnAttachStateChangeListener(Landroid/view/View$OnAttachStateChangeListener;)V

    const/high16 v3, 0x41c00000    # 24.0f

    .line 66
    invoke-static {v10, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {v0, v2, v3, v2, v2}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 67
    invoke-virtual {v12, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 v0, 0x41380000    # 11.5f

    const-string v3, "\u65f6\u5c7f \u00b7 1.3.0"

    .line 111
    invoke-static {v10, v3, v0, v15, v2}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    .line 69
    invoke-virtual {v0, v1}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v1, 0x40a00000    # 5.0f

    .line 70
    invoke-static {v10, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-virtual {v0, v2, v1, v2, v2}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 71
    invoke-virtual {v12, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    return-object v17

    :pswitch_data_96c
    .packed-switch 0x0
        :pswitch_19
    .end packed-switch
.end method
