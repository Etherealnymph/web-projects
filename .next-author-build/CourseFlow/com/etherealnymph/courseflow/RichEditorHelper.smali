.class public final Lcom/etherealnymph/courseflow/RichEditorHelper;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field private final a:Lcom/etherealnymph/courseflow/MainActivity;

.field private final attachments:Ljava/util/List;

.field private final body:Lcom/etherealnymph/courseflow/RichEditText;

.field private final formatStates:Ljava/util/ArrayList;

.field private final formatViews:Ljava/util/ArrayList;

.field private final p:Lcom/etherealnymph/courseflow/Palette;

.field private final preview:Landroid/widget/LinearLayout;

.field private final previewToggle:Landroid/widget/TextView;

.field private final strip:Landroid/widget/LinearLayout;


# direct methods
.method public static synthetic $r8$lambda$3IvKyj7XoZ6utG6fqjuAXV7LROQ(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 2

    .line 83
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    const v0, 0x800005

    .line 83
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->applyAlignment(I)V

    return-void
.end method

.method public static synthetic $r8$lambda$3rW2bNfQiYe9F0JAEmxF9bZbm5s(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 54
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->monthDay(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "\u5f55\u97f3 \u00b7 "

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    new-instance v1, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;

    const/4 v2, 0x2

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {p0, v0, v1}, Lcom/etherealnymph/courseflow/Pickers;->open(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;)V

    return-void
.end method

.method public static synthetic $r8$lambda$4I9ycDwQmaqvqF3Ho2kbsqHCHGc(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 2

    .line 82
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    const/16 v0, 0x11

    .line 82
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->applyAlignment(I)V

    return-void
.end method

.method public static synthetic $r8$lambda$8Tq9DEFF0pXLkaBUTrVcBKeRS2o(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 2

    const-string v0, "\u2610 "

    .line 86
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->insertPlain(Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$8hYOX81DGMcDq4ADmzVSVb8MVrQ(Lcom/etherealnymph/courseflow/RichEditorHelper;)Z
    .registers 2

    .line 72
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    const/4 v0, 0x3

    .line 72
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->isHeadingActive(I)Z

    move-result p0

    return p0
.end method

.method public static $r8$lambda$8j6hmPhWywV_B2rCIivLagOyBBc(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 13

    .line 159
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    .line 159
    iget-object v1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 159
    iget-object v2, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v3, "\u5b57\u4f53\u989c\u8272"

    const-string v4, "\u76f4\u63a5\u5e94\u7528\u5230\u9009\u4e2d\u7684\u6587\u5b57"

    invoke-direct {v0, v1, v2, v3, v4}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 160
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    const-string v4, "\u7ea2"

    const-string v5, "#D64545"

    .line 161
    filled-new-array {v4, v5}, [Ljava/lang/String;

    move-result-object v6

    const-string v4, "\u6a59"

    const-string v5, "#C47A22"

    filled-new-array {v4, v5}, [Ljava/lang/String;

    move-result-object v7

    const-string v4, "\u84dd"

    const-string v5, "#356C8A"

    filled-new-array {v4, v5}, [Ljava/lang/String;

    move-result-object v8

    const-string v4, "\u7eff"

    const-string v5, "#0F7A64"

    filled-new-array {v4, v5}, [Ljava/lang/String;

    move-result-object v9

    const-string v4, "\u7d2b"

    const-string v5, "#7563A8"

    filled-new-array {v4, v5}, [Ljava/lang/String;

    move-result-object v10

    const-string v4, "\u7070"

    const-string v5, "#70807A"

    filled-new-array {v4, v5}, [Ljava/lang/String;

    move-result-object v11

    filled-new-array/range {v6 .. v11}, [[Ljava/lang/String;

    move-result-object v4

    const/4 v5, 0x0

    move v6, v5

    :goto_47
    const/4 v7, 0x6

    if-ge v6, v7, :cond_72

    .line 163
    aget-object v7, v4, v6

    .line 164
    aget-object v8, v7, v5

    invoke-static {v1, v8, v2, v5}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v8

    .line 165
    new-instance v9, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/16 v10, 0xa

    invoke-direct {v9, p0, v7, v0, v10}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v8, v9}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 169
    new-instance v7, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v9, -0x2

    const/high16 v10, 0x3f800000    # 1.0f

    invoke-direct {v7, v5, v9, v10}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    const/high16 v9, 0x40800000    # 4.0f

    .line 171
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    iput v9, v7, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 172
    invoke-virtual {v3, v8, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v6, v6, 0x1

    goto :goto_47

    .line 174
    :cond_72
    invoke-virtual {v0, v3}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const/high16 p0, 0x41280000    # 10.5f

    .line 175
    iget v2, v2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const-string v3, "\u9009\u4e2d\u6587\u5b57\u540e\u70b9\u51fb\u989c\u8272\uff1b\u683c\u5f0f\u4f1a\u76f4\u63a5\u663e\u793a\uff0c\u4e0d\u518d\u51fa\u73b0\u6807\u8bb0\u7b26\u53f7\u3002"

    invoke-static {v1, v3, p0, v2, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p0

    const/high16 v2, 0x41200000    # 10.0f

    .line 177
    invoke-static {v1, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-virtual {p0, v5, v1, v5, v5}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 178
    invoke-virtual {v0, p0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 179
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static synthetic $r8$lambda$DxTxnHT04BKF9xXQFCZl1mNzW1A(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 4

    .line 89
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->preview:Landroid/widget/LinearLayout;

    .line 89
    invoke-virtual {v0}, Landroid/view/View;->getVisibility()I

    move-result v1

    const/4 v2, 0x0

    if-eqz v1, :cond_b

    const/4 v1, 0x1

    goto :goto_c

    :cond_b
    move v1, v2

    :goto_c
    if-eqz v1, :cond_f

    goto :goto_11

    :cond_f
    const/16 v2, 0x8

    .line 90
    :goto_11
    invoke-virtual {v0, v2}, Landroid/view/View;->setVisibility(I)V

    .line 91
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->previewToggle:Landroid/widget/TextView;

    if-eqz v1, :cond_1b

    const-string v2, "\u6536\u8d77\u9884\u89c8"

    goto :goto_1d

    :cond_1b
    const-string v2, "\u9884\u89c8"

    :goto_1d
    invoke-virtual {v0, v2}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    if-eqz v1, :cond_25

    .line 92
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->renderPreview()V

    :cond_25
    return-void
.end method

.method public static synthetic $r8$lambda$LKu-wwhfPelnrvQFPO1qg1Sghmk(Lcom/etherealnymph/courseflow/RichEditorHelper;Ljava/lang/Runnable;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 106
    invoke-interface {p1}, Ljava/lang/Runnable;->run()V

    .line 107
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->refreshFormatButtons()V

    return-void
.end method

.method public static synthetic $r8$lambda$MFsXMxtDO1bUxOiCJo4WEvWIFbE(Lcom/etherealnymph/courseflow/RichEditorHelper;)Z
    .registers 2

    .line 71
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    const/4 v0, 0x2

    .line 71
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->isHeadingActive(I)Z

    move-result p0

    return p0
.end method

.method public static synthetic $r8$lambda$NhLn-ZEQtTItADVRbdiLFQXbQ5Y(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 58
    new-instance v0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;

    const/4 v1, 0x0

    invoke-direct {v0, p0, v1}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/MainActivity;->pickFile(Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;)V

    return-void
.end method

.method public static synthetic $r8$lambda$QBavm9nvJkYaIzNSxKQk0dU2dQM(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 2

    .line 72
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    const/4 v0, 0x3

    .line 72
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->applyHeading(I)V

    return-void
.end method

.method public static synthetic $r8$lambda$R2WfS7MwH9MDNyEaM2_8czbDW-c(Lcom/etherealnymph/courseflow/RichEditorHelper;[Ljava/lang/String;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const/4 v0, 0x1

    .line 166
    aget-object p1, p1, v0

    invoke-static {p1}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I

    move-result p1

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    invoke-virtual {p0, p1}, Lcom/etherealnymph/courseflow/RichEditText;->applyColor(I)V

    .line 167
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void
.end method

.method public static synthetic $r8$lambda$cCTT7LeFJJyjuHYjgy8ghllQwyk(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 51
    new-instance v0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;

    const/4 v1, 0x1

    invoke-direct {v0, p0, v1}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/MainActivity;->captureImage(Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;)V

    return-void
.end method

.method public static $r8$lambda$eIiPXQKgBDOO6UFtr0VV8gCL7A4(Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/Store$Attachment;)V
    .registers 9

    .line 142
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->attachments:Ljava/util/List;

    .line 142
    invoke-interface {v0, p1}, Ljava/util/List;->remove(Ljava/lang/Object;)Z

    .line 277
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    invoke-virtual {v0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v1

    .line 277
    invoke-virtual {v0}, Landroid/widget/TextView;->length()I

    move-result v2

    const-class v3, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;

    const/4 v4, 0x0

    invoke-interface {v1, v4, v2, v3}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object v1

    check-cast v1, [Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;

    .line 278
    array-length v2, v1

    :goto_19
    if-ge v4, v2, :cond_4e

    aget-object v3, v1, v4

    .line 279
    iget-object v5, v3, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->attachment:Lcom/etherealnymph/courseflow/Store$Attachment;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    iget-object v6, p1, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    invoke-virtual {v5, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v5

    if-eqz v5, :cond_4b

    .line 280
    invoke-virtual {v0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    invoke-interface {p1, v3}, Landroid/text/Spanned;->getSpanStart(Ljava/lang/Object;)I

    move-result p1

    .line 281
    invoke-virtual {v0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v1

    invoke-interface {v1, v3}, Landroid/text/Spanned;->getSpanEnd(Ljava/lang/Object;)I

    move-result v1

    if-ltz p1, :cond_4e

    .line 282
    invoke-virtual {v0}, Landroid/widget/TextView;->length()I

    move-result v2

    if-gt v1, v2, :cond_4e

    if-ge p1, v1, :cond_4e

    invoke-virtual {v0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v0

    invoke-interface {v0, p1, v1}, Landroid/text/Editable;->delete(II)Landroid/text/Editable;

    goto :goto_4e

    :cond_4b
    add-int/lit8 v4, v4, 0x1

    goto :goto_19

    .line 144
    :cond_4e
    :goto_4e
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->updateStrip()V

    .line 145
    iget-object p1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->preview:Landroid/widget/LinearLayout;

    invoke-virtual {p1}, Landroid/view/View;->getVisibility()I

    move-result p1

    if-nez p1, :cond_5c

    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->renderPreview()V

    :cond_5c
    return-void
.end method

.method public static synthetic $r8$lambda$eIuG6jeOGeWYMfB_Ph7smE092i4(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 48
    new-instance v0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;

    const/4 v1, 0x3

    invoke-direct {v0, p0, v1}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/MainActivity;->pickImage(Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;)V

    return-void
.end method

.method public static synthetic $r8$lambda$fN5tQSIRbHkLQ7pWkcC8RSgvy4w(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->refreshFormatButtons()V

    return-void
.end method

.method public static synthetic $r8$lambda$j1rhFYfcfeZlhAwEIS1MoPcvdMc(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 2

    .line 70
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    const/4 v0, 0x1

    .line 70
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->applyHeading(I)V

    return-void
.end method

.method public static synthetic $r8$lambda$kKHWP1Hr_CGiDGYoUVb5nflX9e4(Lcom/etherealnymph/courseflow/RichEditorHelper;FLcom/etherealnymph/courseflow/Sheet;)V
    .registers 3

    .line 191
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    .line 191
    invoke-virtual {p0, p1}, Lcom/etherealnymph/courseflow/RichEditText;->applySize(F)V

    .line 192
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void
.end method

.method public static $r8$lambda$sRNC5cZzhdbvIifvXHU9VMbq9WE(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 14

    .line 183
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    .line 183
    iget-object v1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 183
    iget-object v2, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v3, "\u5b57\u53f7"

    const-string v4, "\u76f4\u63a5\u5e94\u7528\u5230\u9009\u4e2d\u7684\u6587\u5b57"

    invoke-direct {v0, v1, v2, v3, v4}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 184
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    const-string v4, "\u5c0f"

    const-string v5, "\u6b63\u6587"

    const-string v6, "\u5927"

    const-string v7, "\u6807\u9898"

    .line 185
    filled-new-array {v4, v5, v6, v7}, [Ljava/lang/String;

    move-result-object v4

    const/4 v5, 0x4

    new-array v6, v5, [F

    .line 186
    fill-array-data v6, :array_54

    const/4 v7, 0x0

    move v8, v7

    :goto_25
    if-ge v8, v5, :cond_4d

    .line 188
    aget v9, v6, v8

    .line 189
    aget-object v10, v4, v8

    invoke-static {v1, v10, v2, v7}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v10

    .line 190
    new-instance v11, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda5;

    invoke-direct {v11, p0, v9, v0}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda5;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;FLcom/etherealnymph/courseflow/Sheet;)V

    invoke-virtual {v10, v11}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 194
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v11, -0x2

    const/high16 v12, 0x3f800000    # 1.0f

    invoke-direct {v9, v7, v11, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    const/high16 v11, 0x40800000    # 4.0f

    .line 196
    invoke-static {v1, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    iput v11, v9, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 197
    invoke-virtual {v3, v10, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v8, v8, 0x1

    goto :goto_25

    .line 199
    :cond_4d
    invoke-virtual {v0, v3}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 200
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void

    :array_54
    .array-data 4
        0x41400000    # 12.0f
        0x41600000    # 14.0f
        0x41900000    # 18.0f
        0x41b00000    # 22.0f
    .end array-data
.end method

.method public static synthetic $r8$lambda$tT1ZF-ErqKk2-RPeFFeviRFN1lw(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 2

    .line 71
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    const/4 v0, 0x2

    .line 71
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->applyHeading(I)V

    return-void
.end method

.method public static synthetic $r8$lambda$uDY2VQUMWRFblYj9-WyYXPWhwvU(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 2

    const-string v0, "\u2022 "

    .line 85
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->insertPlain(Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$wLPkihL4AWV9RBrAasN2mTCAhFI(Lcom/etherealnymph/courseflow/RichEditorHelper;)V
    .registers 2

    .line 81
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    const v0, 0x800003

    .line 81
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->applyAlignment(I)V

    return-void
.end method

.method public static synthetic $r8$lambda$xW-Tb1cEnOwV9XKrDXMh_DxShFU(Lcom/etherealnymph/courseflow/RichEditorHelper;)Z
    .registers 2

    .line 70
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    const/4 v0, 0x1

    .line 70
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->isHeadingActive(I)Z

    move-result p0

    return p0
.end method

.method public constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/RichEditText;Ljava/util/ArrayList;)V
    .registers 5

    .line 29
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 26
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->formatViews:Ljava/util/ArrayList;

    .line 27
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->formatStates:Ljava/util/ArrayList;

    .line 30
    iput-object p1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 31
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->p:Lcom/etherealnymph/courseflow/Palette;

    .line 32
    iput-object p2, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    if-nez p3, :cond_22

    .line 33
    new-instance p3, Ljava/util/ArrayList;

    invoke-direct {p3}, Ljava/util/ArrayList;-><init>()V

    .line 34
    :cond_22
    iput-object p3, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->attachments:Ljava/util/List;

    .line 35
    invoke-virtual {p2, p3}, Lcom/etherealnymph/courseflow/RichEditText;->setRichAttachments(Ljava/util/List;)V

    .line 37
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object p2

    iput-object p2, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->strip:Landroid/widget/LinearLayout;

    .line 38
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object p2

    iput-object p2, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->preview:Landroid/widget/LinearLayout;

    const/16 p3, 0x8

    .line 39
    invoke-virtual {p2, p3}, Landroid/view/View;->setVisibility(I)V

    const-string p2, "\u9884\u89c8"

    .line 40
    iget p3, v0, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-static {p1, p2, p3}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->previewToggle:Landroid/widget/TextView;

    return-void
.end method

.method private addButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/lang/Runnable;)V
    .registers 5

    .line 265
    invoke-direct {p0, p2}, Lcom/etherealnymph/courseflow/RichEditorHelper;->toolbarButton(Ljava/lang/String;)Landroid/widget/TextView;

    move-result-object p0

    .line 266
    new-instance p2, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda3;

    const/4 v0, 0x1

    invoke-direct {p2, p3, v0}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda3;-><init>(Ljava/lang/Runnable;I)V

    invoke-virtual {p0, p2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 267
    invoke-virtual {p1, p0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    return-void
.end method

.method private addFormatButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/util/function/BooleanSupplier;Ljava/lang/Runnable;)V
    .registers 7

    .line 104
    invoke-direct {p0, p2}, Lcom/etherealnymph/courseflow/RichEditorHelper;->toolbarButton(Ljava/lang/String;)Landroid/widget/TextView;

    move-result-object p2

    .line 105
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    const/16 v1, 0xb

    invoke-direct {v0, p0, p4, v1}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {p2, v0}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 109
    invoke-virtual {p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 110
    iget-object p1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->formatViews:Ljava/util/ArrayList;

    invoke-virtual {p1, p2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 111
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->formatStates:Ljava/util/ArrayList;

    invoke-virtual {p0, p3}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    return-void
.end method

.method private insertPlain(Ljava/lang/String;)V
    .registers 4

    .line 258
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionStart()I

    move-result v0

    const/4 v1, 0x0

    invoke-static {v1, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 259
    invoke-virtual {p0}, Landroid/widget/TextView;->length()I

    move-result v1

    if-le v0, v1, :cond_15

    invoke-virtual {p0}, Landroid/widget/TextView;->length()I

    move-result v0

    .line 260
    :cond_15
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v1

    invoke-interface {v1, v0, p1}, Landroid/text/Editable;->insert(ILjava/lang/CharSequence;)Landroid/text/Editable;

    .line 261
    invoke-virtual {p0}, Landroid/widget/TextView;->length()I

    move-result v1

    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result p1

    add-int/2addr p1, v0

    invoke-static {v1, p1}, Ljava/lang/Math;->min(II)I

    move-result p1

    invoke-virtual {p0, p1}, Landroid/widget/EditText;->setSelection(I)V

    return-void
.end method

.method private refreshFormatButtons()V
    .registers 8

    const/4 v0, 0x0

    .line 115
    :goto_1
    iget-object v1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->formatViews:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->size()I

    move-result v2

    if-ge v0, v2, :cond_49

    .line 116
    invoke-virtual {v1, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Landroid/widget/TextView;

    .line 117
    iget-object v2, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->formatStates:Ljava/util/ArrayList;

    invoke-virtual {v2, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/util/function/BooleanSupplier;

    invoke-interface {v2}, Ljava/util/function/BooleanSupplier;->getAsBoolean()Z

    move-result v2

    .line 118
    iget-object v3, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->p:Lcom/etherealnymph/courseflow/Palette;

    if-eqz v2, :cond_22

    iget v4, v3, Lcom/etherealnymph/courseflow/Palette;->primary:I

    goto :goto_24

    :cond_22
    iget v4, v3, Lcom/etherealnymph/courseflow/Palette;->sub:I

    :goto_24
    invoke-virtual {v1, v4}, Landroid/widget/TextView;->setTextColor(I)V

    if-eqz v2, :cond_2c

    .line 119
    iget v2, v3, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    goto :goto_2e

    :cond_2c
    iget v2, v3, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    .line 120
    :goto_2e
    iget-object v4, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/high16 v5, 0x41100000    # 9.0f

    invoke-static {v4, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    int-to-float v5, v5

    iget v3, v3, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/16 v6, 0x12

    invoke-static {v3, v6}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v3

    .line 119
    invoke-static {v4, v2, v5, v3}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v2

    invoke-virtual {v1, v2}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    add-int/lit8 v0, v0, 0x1

    goto :goto_1

    :cond_49
    return-void
.end method

.method private renderPreview()V
    .registers 5

    .line 153
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->preview:Landroid/widget/LinearLayout;

    invoke-virtual {v0}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 154
    iget-object v1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/high16 v2, 0x41200000    # 10.0f

    invoke-static {v1, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/4 v3, 0x0

    invoke-virtual {v0, v3, v2, v3, v3}, Landroid/view/View;->setPadding(IIII)V

    .line 155
    iget-object v2, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    invoke-virtual {v2}, Lcom/etherealnymph/courseflow/RichEditText;->getMarkup()Ljava/lang/String;

    move-result-object v2

    iget-object v3, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->p:Lcom/etherealnymph/courseflow/Palette;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->attachments:Ljava/util/List;

    invoke-static {v1, v2, p0, v3}, Lcom/etherealnymph/courseflow/RichText;->render(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Ljava/util/List;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/LinearLayout;

    move-result-object p0

    invoke-virtual {v0, p0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    return-void
.end method

.method private toolbarButton(Ljava/lang/String;)Landroid/widget/TextView;
    .registers 9

    .line 245
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v1, v0, Lcom/etherealnymph/courseflow/Palette;->sub:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/high16 v2, 0x41300000    # 11.0f

    const/4 v3, 0x1

    invoke-static {p0, p1, v2, v1, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    const/16 v1, 0x11

    .line 246
    invoke-virtual {p1, v1}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v1, 0x41100000    # 9.0f

    .line 247
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/high16 v4, 0x40e00000    # 7.0f

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {p1, v2, v5, v6, v4}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 248
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    int-to-float v1, v1

    iget v2, v0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/16 v4, 0x12

    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v2

    iget v0, v0, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    invoke-static {p0, v0, v1, v2}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v0

    invoke-virtual {p1, v0}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 249
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v1, -0x2

    invoke-direct {v0, v1, v1}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v1, 0x40800000    # 4.0f

    .line 251
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    iput p0, v0, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 252
    invoke-virtual {p1, v0}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 253
    invoke-virtual {p1, v3}, Landroid/view/View;->setClickable(Z)V

    return-object p1
.end method

.method private updateStrip()V
    .registers 17

    move-object/from16 v0, p0

    .line 204
    iget-object v1, v0, Lcom/etherealnymph/courseflow/RichEditorHelper;->strip:Landroid/widget/LinearLayout;

    invoke-virtual {v1}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 205
    iget-object v2, v0, Lcom/etherealnymph/courseflow/RichEditorHelper;->attachments:Ljava/util/List;

    invoke-interface {v2}, Ljava/util/List;->isEmpty()Z

    move-result v3

    if-eqz v3, :cond_10

    return-void

    .line 206
    :cond_10
    invoke-interface {v2}, Ljava/util/List;->size()I

    move-result v3

    new-instance v4, Ljava/lang/StringBuilder;

    const-string v5, "\u9644\u4ef6 \u00b7 "

    invoke-direct {v4, v5}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    const/high16 v4, 0x41280000    # 10.5f

    iget-object v5, v0, Lcom/etherealnymph/courseflow/RichEditorHelper;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v6, v5, Lcom/etherealnymph/courseflow/Palette;->faint:I

    iget-object v7, v0, Lcom/etherealnymph/courseflow/RichEditorHelper;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/4 v8, 0x1

    invoke-static {v7, v3, v4, v6, v8}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    const/high16 v4, 0x40e00000    # 7.0f

    .line 207
    invoke-static {v7, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v6, 0x40800000    # 4.0f

    invoke-static {v7, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/4 v10, 0x0

    invoke-virtual {v3, v10, v4, v10, v9}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 208
    invoke-virtual {v1, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 209
    new-instance v3, Landroid/widget/HorizontalScrollView;

    invoke-direct {v3, v7}, Landroid/widget/HorizontalScrollView;-><init>(Landroid/content/Context;)V

    .line 210
    invoke-virtual {v3, v10}, Landroid/view/View;->setHorizontalScrollBarEnabled(Z)V

    .line 211
    invoke-static {v7}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    .line 212
    invoke-virtual {v3, v4}, Landroid/widget/HorizontalScrollView;->addView(Landroid/view/View;)V

    .line 213
    invoke-interface {v2}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object v2

    :goto_55
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v9

    if-eqz v9, :cond_137

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v9

    check-cast v9, Lcom/etherealnymph/courseflow/Store$Attachment;

    .line 214
    invoke-static {v7}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v11

    .line 215
    iget v12, v5, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    const/high16 v13, 0x41200000    # 10.0f

    invoke-static {v7, v12, v13}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v12

    invoke-virtual {v11, v12}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v12, 0x41000000    # 8.0f

    .line 216
    invoke-static {v7, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    const/high16 v14, 0x40a00000    # 5.0f

    invoke-static {v7, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-static {v7, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v7, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v11, v12, v15, v6, v8}, Landroid/view/View;->setPadding(IIII)V

    .line 217
    iget-object v6, v9, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    const-string v8, "image"

    invoke-virtual {v8, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-eqz v6, :cond_b9

    .line 218
    new-instance v6, Landroid/widget/ImageView;

    invoke-direct {v6, v7}, Landroid/widget/ImageView;-><init>(Landroid/content/Context;)V

    .line 219
    iget-object v8, v9, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    const/16 v12, 0x50

    invoke-static {v12, v12, v8}, Lcom/etherealnymph/courseflow/Pickers;->decodeImage(IILjava/lang/String;)Landroid/graphics/Bitmap;

    move-result-object v8

    invoke-virtual {v6, v8}, Landroid/widget/ImageView;->setImageBitmap(Landroid/graphics/Bitmap;)V

    .line 220
    sget-object v8, Landroid/widget/ImageView$ScaleType;->CENTER_CROP:Landroid/widget/ImageView$ScaleType;

    invoke-virtual {v6, v8}, Landroid/widget/ImageView;->setScaleType(Landroid/widget/ImageView$ScaleType;)V

    .line 221
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v12, 0x41c00000    # 24.0f

    invoke-static {v7, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-static {v7, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-direct {v8, v15, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v11, v6, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    goto :goto_d5

    :cond_b9
    const-string v6, "audio"

    .line 223
    iget-object v8, v9, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    invoke-virtual {v6, v8}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-eqz v6, :cond_c7

    const v6, 0x7f030013

    goto :goto_ca

    :cond_c7
    const v6, 0x7f03000f

    :goto_ca
    const/16 v8, 0xf

    .line 224
    iget v12, v5, Lcom/etherealnymph/courseflow/Palette;->primary:I

    .line 223
    invoke-static {v7, v6, v8, v12}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v6

    invoke-virtual {v11, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 226
    :goto_d5
    iget-object v6, v9, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    iget v8, v5, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v7, v6, v13, v8, v10}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v6

    const/high16 v8, 0x42c80000    # 100.0f

    .line 227
    invoke-static {v7, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v6, v8}, Landroid/widget/TextView;->setMaxWidth(I)V

    const/4 v8, 0x1

    .line 228
    invoke-virtual {v6, v8}, Landroid/widget/TextView;->setSingleLine(Z)V

    .line 229
    sget-object v12, Landroid/text/TextUtils$TruncateAt;->END:Landroid/text/TextUtils$TruncateAt;

    invoke-virtual {v6, v12}, Landroid/widget/TextView;->setEllipsize(Landroid/text/TextUtils$TruncateAt;)V

    .line 230
    invoke-static {v7, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    const/high16 v13, 0x40800000    # 4.0f

    invoke-static {v7, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-virtual {v6, v12, v10, v14, v10}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 231
    invoke-virtual {v11, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 v6, 0x41500000    # 13.0f

    .line 232
    iget v12, v5, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const-string v14, "\u00d7"

    invoke-static {v7, v14, v6, v12, v8}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v6

    const/high16 v12, 0x40400000    # 3.0f

    .line 233
    invoke-static {v7, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v7, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-virtual {v6, v14, v10, v12, v10}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 234
    new-instance v12, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    const/16 v14, 0xa

    invoke-direct {v12, v0, v9, v14}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v6, v12}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 235
    invoke-virtual {v11, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 236
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v9, -0x2

    invoke-direct {v6, v9, v9}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v9, 0x40c00000    # 6.0f

    .line 238
    invoke-static {v7, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    iput v9, v6, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 239
    invoke-virtual {v4, v11, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    move v6, v13

    goto/16 :goto_55

    .line 241
    :cond_137
    invoke-virtual {v1, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    return-void
.end method


# virtual methods
.method public final addAttachment(Lcom/etherealnymph/courseflow/Store$Attachment;)V
    .registers 4

    if-nez p1, :cond_3

    return-void

    .line 135
    :cond_3
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->attachments:Ljava/util/List;

    invoke-interface {v0, p1}, Ljava/util/List;->contains(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_e

    invoke-interface {v0, p1}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    .line 136
    :cond_e
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    invoke-virtual {v0, p1}, Lcom/etherealnymph/courseflow/RichEditText;->insertAttachment(Lcom/etherealnymph/courseflow/Store$Attachment;)V

    .line 137
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->updateStrip()V

    .line 138
    iget-object p1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->preview:Landroid/widget/LinearLayout;

    invoke-virtual {p1}, Landroid/view/View;->getVisibility()I

    move-result p1

    if-nez p1, :cond_21

    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->renderPreview()V

    :cond_21
    return-void
.end method

.method public final attachments()Ljava/util/ArrayList;
    .registers 2

    .line 149
    new-instance v0, Ljava/util/ArrayList;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->attachments:Ljava/util/List;

    invoke-direct {v0, p0}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    return-object v0
.end method

.method public final preview()Landroid/widget/LinearLayout;
    .registers 1

    .line 130
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->preview:Landroid/widget/LinearLayout;

    return-object p0
.end method

.method public final strip()Landroid/widget/LinearLayout;
    .registers 1

    .line 125
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->updateStrip()V

    .line 126
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->strip:Landroid/widget/LinearLayout;

    return-object p0
.end method

.method public final toolbar()Landroid/widget/LinearLayout;
    .registers 13

    .line 44
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    .line 45
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const/high16 v3, 0x40000000    # 2.0f

    .line 46
    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v5, 0x40a00000    # 5.0f

    invoke-static {v0, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    const/4 v6, 0x0

    invoke-virtual {v2, v6, v4, v6, v5}, Landroid/view/View;->setPadding(IIII)V

    const-string v4, "\u76f8\u518c"

    .line 47
    invoke-direct {p0, v4}, Lcom/etherealnymph/courseflow/RichEditorHelper;->toolbarButton(Ljava/lang/String;)Landroid/widget/TextView;

    move-result-object v4

    .line 48
    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;

    invoke-direct {v5, p0, v6}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    invoke-virtual {v4, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 49
    invoke-virtual {v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v4, "\u62cd\u7167"

    .line 50
    invoke-direct {p0, v4}, Lcom/etherealnymph/courseflow/RichEditorHelper;->toolbarButton(Ljava/lang/String;)Landroid/widget/TextView;

    move-result-object v4

    .line 51
    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;

    const/4 v7, 0x1

    invoke-direct {v5, p0, v7}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    invoke-virtual {v4, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 52
    invoke-virtual {v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v4, "\u5f55\u97f3"

    .line 53
    invoke-direct {p0, v4}, Lcom/etherealnymph/courseflow/RichEditorHelper;->toolbarButton(Ljava/lang/String;)Landroid/widget/TextView;

    move-result-object v4

    .line 54
    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;

    const/4 v8, 0x4

    invoke-direct {v5, p0, v8}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    invoke-virtual {v4, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 56
    invoke-virtual {v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v4, "\u6587\u4ef6"

    .line 57
    invoke-direct {p0, v4}, Lcom/etherealnymph/courseflow/RichEditorHelper;->toolbarButton(Ljava/lang/String;)Landroid/widget/TextView;

    move-result-object v4

    .line 58
    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;

    const/4 v9, 0x6

    invoke-direct {v5, p0, v9}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    invoke-virtual {v4, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 59
    invoke-virtual {v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 60
    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 62
    new-instance v2, Landroid/widget/HorizontalScrollView;

    invoke-direct {v2, v0}, Landroid/widget/HorizontalScrollView;-><init>(Landroid/content/Context;)V

    .line 63
    invoke-virtual {v2, v6}, Landroid/view/View;->setHorizontalScrollBarEnabled(Z)V

    .line 64
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    .line 65
    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-virtual {v4, v6, v5, v6, v0}, Landroid/view/View;->setPadding(IIII)V

    .line 66
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->body:Lcom/etherealnymph/courseflow/RichEditText;

    invoke-static {v0}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;

    invoke-direct {v3, v0, v6}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;

    invoke-direct {v5, v0, v6}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    const-string v10, "B"

    invoke-direct {p0, v4, v10, v3, v5}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addFormatButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/util/function/BooleanSupplier;Ljava/lang/Runnable;)V

    .line 67
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;

    invoke-direct {v3, v0, v8}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;

    const/4 v10, 0x5

    invoke-direct {v5, v0, v10}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    const-string v11, "I"

    invoke-direct {p0, v4, v11, v3, v5}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addFormatButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/util/function/BooleanSupplier;Ljava/lang/Runnable;)V

    .line 68
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;

    invoke-direct {v3, v0, v10}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;

    invoke-direct {v5, v0, v9}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    const-string v11, "U"

    invoke-direct {p0, v4, v11, v3, v5}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addFormatButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/util/function/BooleanSupplier;Ljava/lang/Runnable;)V

    .line 69
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;

    invoke-direct {v3, v0, v7}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;

    invoke-direct {v5, v0, v7}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    const-string v11, "S"

    invoke-direct {p0, v4, v11, v3, v5}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addFormatButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/util/function/BooleanSupplier;Ljava/lang/Runnable;)V

    .line 70
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda1;

    invoke-direct {v3, p0, v6}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;

    invoke-direct {v5, p0, v6}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    const-string v6, "H1"

    invoke-direct {p0, v4, v6, v3, v5}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addFormatButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/util/function/BooleanSupplier;Ljava/lang/Runnable;)V

    .line 71
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda1;

    invoke-direct {v3, p0, v7}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;

    invoke-direct {v5, p0, v7}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    const-string v6, "H2"

    invoke-direct {p0, v4, v6, v3, v5}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addFormatButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/util/function/BooleanSupplier;Ljava/lang/Runnable;)V

    .line 72
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda1;

    const/4 v5, 0x2

    invoke-direct {v3, p0, v5}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    new-instance v6, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;

    invoke-direct {v6, p0, v5}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    const-string v7, "H3"

    invoke-direct {p0, v4, v7, v3, v6}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addFormatButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/util/function/BooleanSupplier;Ljava/lang/Runnable;)V

    .line 73
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;

    invoke-direct {v3, v0, v5}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    new-instance v6, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;

    invoke-direct {v6, v0, v5}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    const-string v7, "\u6ce8\u91ca"

    invoke-direct {p0, v4, v7, v3, v6}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addFormatButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/util/function/BooleanSupplier;Ljava/lang/Runnable;)V

    .line 74
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;

    const/4 v6, 0x3

    invoke-direct {v3, v0, v6}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    new-instance v7, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;

    invoke-direct {v7, v0, v6}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    const-string v11, "\u9ad8\u4eae"

    invoke-direct {p0, v4, v11, v3, v7}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addFormatButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/util/function/BooleanSupplier;Ljava/lang/Runnable;)V

    const-string v3, "\u989c\u8272"

    .line 75
    invoke-direct {p0, v3}, Lcom/etherealnymph/courseflow/RichEditorHelper;->toolbarButton(Ljava/lang/String;)Landroid/widget/TextView;

    move-result-object v3

    .line 76
    new-instance v7, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;

    invoke-direct {v7, p0, v5}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    invoke-virtual {v3, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 77
    invoke-virtual {v4, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v3, "\u5b57\u53f7"

    .line 78
    invoke-direct {p0, v3}, Lcom/etherealnymph/courseflow/RichEditorHelper;->toolbarButton(Ljava/lang/String;)Landroid/widget/TextView;

    move-result-object v3

    .line 79
    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;

    invoke-direct {v5, p0, v6}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    invoke-virtual {v3, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 80
    invoke-virtual {v4, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 81
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;

    invoke-direct {v3, p0, v6}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    const-string v5, "\u5de6"

    invoke-direct {p0, v4, v5, v3}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 82
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;

    invoke-direct {v3, p0, v8}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    const-string v5, "\u4e2d"

    invoke-direct {p0, v4, v5, v3}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 83
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;

    invoke-direct {v3, p0, v10}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    const-string v5, "\u53f3"

    invoke-direct {p0, v4, v5, v3}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 84
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;

    invoke-direct {v3, v0, v8}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/RichEditText;I)V

    const-string v5, "\u8868\u683c"

    invoke-direct {p0, v4, v5, v3}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 85
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;

    invoke-direct {v3, p0, v9}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    const-string v5, "\u2022"

    invoke-direct {p0, v4, v5, v3}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 86
    new-instance v3, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;

    const/4 v5, 0x7

    invoke-direct {v3, p0, v5}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    const-string v5, "\u2610"

    invoke-direct {p0, v4, v5, v3}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addButton(Landroid/widget/LinearLayout;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 88
    iget-object v3, p0, Lcom/etherealnymph/courseflow/RichEditorHelper;->previewToggle:Landroid/widget/TextView;

    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;

    invoke-direct {v5, p0, v10}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    invoke-virtual {v3, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 94
    invoke-virtual {v4, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 95
    invoke-virtual {v2, v4}, Landroid/widget/HorizontalScrollView;->addView(Landroid/view/View;)V

    .line 96
    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 97
    new-instance v2, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;

    const/16 v3, 0x8

    invoke-direct {v2, p0, v3}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V

    invoke-virtual {v0, v2}, Lcom/etherealnymph/courseflow/RichEditText;->setFormatListener(Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;)V

    .line 98
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->refreshFormatButtons()V

    return-object v1
.end method
