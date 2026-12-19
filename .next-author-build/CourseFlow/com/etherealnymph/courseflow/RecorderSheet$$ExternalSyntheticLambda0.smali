.class public final synthetic Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic f$0:[Z

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$10:Landroid/os/Handler;

.field public final synthetic f$11:[Lcom/etherealnymph/courseflow/Store$Attachment;

.field public final synthetic f$2:[Landroid/media/MediaRecorder;

.field public final synthetic f$3:[Ljava/io/File;

.field public final synthetic f$4:[I

.field public final synthetic f$5:Landroid/widget/TextView;

.field public final synthetic f$6:Landroid/widget/TextView;

.field public final synthetic f$7:Landroid/widget/TextView;

.field public final synthetic f$8:Landroid/widget/TextView;

.field public final synthetic f$9:Landroid/widget/TextView;


# direct methods
.method public synthetic constructor <init>(Landroid/os/Handler;Landroid/widget/TextView;Landroid/widget/TextView;Landroid/widget/TextView;Landroid/widget/TextView;Landroid/widget/TextView;Lcom/etherealnymph/courseflow/MainActivity;[I[Landroid/media/MediaRecorder;[Lcom/etherealnymph/courseflow/Store$Attachment;[Ljava/io/File;[Z)V
    .registers 13

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p12, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$0:[Z

    iput-object p7, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$1:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p9, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$2:[Landroid/media/MediaRecorder;

    iput-object p11, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$3:[Ljava/io/File;

    iput-object p8, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$4:[I

    iput-object p2, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$5:Landroid/widget/TextView;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$6:Landroid/widget/TextView;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$7:Landroid/widget/TextView;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$8:Landroid/widget/TextView;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$9:Landroid/widget/TextView;

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$10:Landroid/os/Handler;

    iput-object p10, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$11:[Lcom/etherealnymph/courseflow/Store$Attachment;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 14

    iget-object p1, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$1:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$2:[Landroid/media/MediaRecorder;

    iget-object v3, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$3:[Ljava/io/File;

    iget-object v5, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$4:[I

    iget-object v6, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$5:Landroid/widget/TextView;

    iget-object v7, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$6:Landroid/widget/TextView;

    iget-object v8, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$7:Landroid/widget/TextView;

    iget-object v9, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$8:Landroid/widget/TextView;

    iget-object v10, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$9:Landroid/widget/TextView;

    iget-object v11, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$10:Landroid/os/Handler;

    .line 78
    iget-object v4, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$0:[Z

    const/4 v0, 0x0

    aget-boolean v1, v4, v0

    if-nez v1, :cond_27

    .line 79
    new-instance p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;

    move-object v0, p0

    move-object v1, p1

    invoke-direct/range {v0 .. v11}, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/MainActivity;[Landroid/media/MediaRecorder;[Ljava/io/File;[Z[ILandroid/widget/TextView;Landroid/widget/TextView;Landroid/widget/TextView;Landroid/widget/TextView;Landroid/widget/TextView;Landroid/os/Handler;)V

    invoke-virtual {p1, p0}, Lcom/etherealnymph/courseflow/MainActivity;->requestRecordPermission(Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;)V

    goto/16 :goto_b7

    .line 249
    :cond_27
    aput-boolean v0, v4, v0

    .line 251
    :try_start_29
    aget-object v1, v2, v0

    invoke-virtual {v1}, Landroid/media/MediaRecorder;->stop()V

    .line 252
    aget-object v1, v2, v0

    invoke-virtual {v1}, Landroid/media/MediaRecorder;->release()V
    :try_end_33
    .catch Ljava/lang/Exception; {:try_start_29 .. :try_end_33} :catch_b2

    const/4 v1, 0x0

    .line 257
    aput-object v1, v2, v0

    const-string v1, "\u91cd\u65b0\u5f55\u5236"

    .line 258
    invoke-virtual {v8, v1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 259
    invoke-virtual {v6}, Landroid/widget/TextView;->getText()Ljava/lang/CharSequence;

    move-result-object v1

    invoke-static {v1}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v1

    const-string v2, "\u5f55\u97f3\u5b8c\u6210 \u00b7 "

    invoke-virtual {v2, v1}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v7, v1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 260
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v1

    iget v1, v1, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-virtual {v7, v1}, Landroid/widget/TextView;->setTextColor(I)V

    .line 261
    aget-object v1, v3, v0

    if-eqz v1, :cond_ac

    invoke-virtual {v1}, Ljava/io/File;->exists()Z

    move-result v1

    if-eqz v1, :cond_ac

    aget v1, v5, v0

    const/4 v2, 0x1

    if-lt v1, v2, :cond_ac

    .line 262
    new-instance p1, Lcom/etherealnymph/courseflow/Store$Attachment;

    invoke-direct {p1}, Lcom/etherealnymph/courseflow/Store$Attachment;-><init>()V

    const-string v1, "att"

    .line 263
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, p1, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    const-string v1, "audio"

    .line 264
    iput-object v1, p1, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    .line 265
    invoke-virtual {v6}, Landroid/widget/TextView;->getText()Ljava/lang/CharSequence;

    move-result-object v1

    invoke-static {v1}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v1

    const-string v4, "\u5f55\u97f3 "

    invoke-virtual {v4, v1}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, p1, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    .line 266
    aget-object v1, v3, v0

    invoke-virtual {v1}, Ljava/io/File;->getAbsolutePath()Ljava/lang/String;

    move-result-object v1

    iput-object v1, p1, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    const-string v1, "audio/mp4"

    .line 267
    iput-object v1, p1, Lcom/etherealnymph/courseflow/Store$Attachment;->mime:Ljava/lang/String;

    .line 268
    aget-object v1, v3, v0

    invoke-virtual {v1}, Ljava/io/File;->length()J

    move-result-wide v3

    iput-wide v3, p1, Lcom/etherealnymph/courseflow/Store$Attachment;->size:J

    .line 269
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;->f$11:[Lcom/etherealnymph/courseflow/Store$Attachment;

    aput-object p1, p0, v0

    .line 270
    invoke-virtual {v9, v2}, Landroid/widget/TextView;->setEnabled(Z)V

    const/high16 p0, 0x3f800000    # 1.0f

    .line 271
    invoke-virtual {v9, p0}, Landroid/view/View;->setAlpha(F)V

    .line 272
    invoke-virtual {v10, v2}, Landroid/widget/TextView;->setEnabled(Z)V

    .line 273
    invoke-virtual {v10, p0}, Landroid/view/View;->setAlpha(F)V

    goto :goto_b7

    :cond_ac
    const-string p0, "\u5f55\u97f3\u592a\u77ed\u4e86"

    .line 275
    invoke-static {p1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_b7

    :catch_b2
    const-string p0, "\u5f55\u97f3\u4fdd\u5b58\u5931\u8d25"

    .line 254
    invoke-static {p1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :goto_b7
    return-void
.end method
