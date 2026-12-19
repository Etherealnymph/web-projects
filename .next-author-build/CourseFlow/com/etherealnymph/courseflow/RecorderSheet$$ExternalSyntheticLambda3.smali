.class public final synthetic Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$1:[Landroid/media/MediaRecorder;

.field public final synthetic f$10:Landroid/os/Handler;

.field public final synthetic f$2:[Ljava/io/File;

.field public final synthetic f$3:[Z

.field public final synthetic f$4:[I

.field public final synthetic f$5:Landroid/widget/TextView;

.field public final synthetic f$6:Landroid/widget/TextView;

.field public final synthetic f$7:Landroid/widget/TextView;

.field public final synthetic f$8:Landroid/widget/TextView;

.field public final synthetic f$9:Landroid/widget/TextView;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;[Landroid/media/MediaRecorder;[Ljava/io/File;[Z[ILandroid/widget/TextView;Landroid/widget/TextView;Landroid/widget/TextView;Landroid/widget/TextView;Landroid/widget/TextView;Landroid/os/Handler;)V
    .registers 12

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$1:[Landroid/media/MediaRecorder;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$2:[Ljava/io/File;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$3:[Z

    iput-object p5, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$4:[I

    iput-object p6, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$5:Landroid/widget/TextView;

    iput-object p7, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$6:Landroid/widget/TextView;

    iput-object p8, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$7:Landroid/widget/TextView;

    iput-object p9, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$8:Landroid/widget/TextView;

    iput-object p10, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$9:Landroid/widget/TextView;

    iput-object p11, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$10:Landroid/os/Handler;

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 18

    move-object/from16 v0, p0

    iget-object v1, v0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v2, v0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$1:[Landroid/media/MediaRecorder;

    iget-object v3, v0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$2:[Ljava/io/File;

    iget-object v4, v0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$3:[Z

    iget-object v5, v0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$4:[I

    iget-object v6, v0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$5:Landroid/widget/TextView;

    iget-object v7, v0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$6:Landroid/widget/TextView;

    iget-object v8, v0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$7:Landroid/widget/TextView;

    iget-object v9, v0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$8:Landroid/widget/TextView;

    iget-object v10, v0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$9:Landroid/widget/TextView;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->f$10:Landroid/os/Handler;

    const-string v11, "audio_"

    .line 23
    :try_start_1a
    new-instance v13, Ljava/io/File;

    invoke-virtual {v1}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object v14

    const-string v15, "attachments"

    invoke-direct {v13, v14, v15}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 24
    invoke-virtual {v13}, Ljava/io/File;->exists()Z

    move-result v14

    if-nez v14, :cond_2e

    .line 26
    invoke-virtual {v13}, Ljava/io/File;->mkdirs()Z

    .line 207
    :cond_2e
    new-instance v14, Ljava/io/File;

    move-object v15, v13

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v12

    move-object/from16 v16, v15

    new-instance v15, Ljava/lang/StringBuilder;

    invoke-direct {v15, v11}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v15, v12, v13}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v11, ".m4a"

    invoke-virtual {v15, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v15}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v11

    move-object/from16 v12, v16

    invoke-direct {v14, v12, v11}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    const/4 v11, 0x0

    aput-object v14, v3, v11

    .line 208
    new-instance v12, Landroid/media/MediaRecorder;

    invoke-direct {v12}, Landroid/media/MediaRecorder;-><init>()V

    aput-object v12, v2, v11

    const/4 v13, 0x1

    .line 209
    invoke-virtual {v12, v13}, Landroid/media/MediaRecorder;->setAudioSource(I)V

    .line 210
    aget-object v12, v2, v11

    const/4 v14, 0x2

    invoke-virtual {v12, v14}, Landroid/media/MediaRecorder;->setOutputFormat(I)V

    .line 211
    aget-object v12, v2, v11

    const/4 v14, 0x3

    invoke-virtual {v12, v14}, Landroid/media/MediaRecorder;->setAudioEncoder(I)V

    .line 212
    aget-object v12, v2, v11

    const v14, 0xac44

    invoke-virtual {v12, v14}, Landroid/media/MediaRecorder;->setAudioSamplingRate(I)V

    .line 213
    aget-object v12, v2, v11

    const v14, 0x17700

    invoke-virtual {v12, v14}, Landroid/media/MediaRecorder;->setAudioEncodingBitRate(I)V

    .line 214
    aget-object v12, v2, v11

    aget-object v3, v3, v11

    invoke-virtual {v3}, Ljava/io/File;->getAbsolutePath()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v12, v3}, Landroid/media/MediaRecorder;->setOutputFile(Ljava/lang/String;)V

    .line 215
    aget-object v3, v2, v11

    invoke-virtual {v3}, Landroid/media/MediaRecorder;->prepare()V

    .line 216
    aget-object v3, v2, v11

    invoke-virtual {v3}, Landroid/media/MediaRecorder;->start()V

    .line 217
    aput-boolean v13, v4, v11

    .line 218
    aput v11, v5, v11

    const-string v3, "\u505c\u6b62\u5f55\u97f3"

    .line 219
    invoke-virtual {v8, v3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 220
    invoke-virtual {v9, v11}, Landroid/widget/TextView;->setEnabled(Z)V

    const v3, 0x3ecccccd    # 0.4f

    .line 221
    invoke-virtual {v9, v3}, Landroid/view/View;->setAlpha(F)V

    .line 222
    invoke-virtual {v10, v11}, Landroid/widget/TextView;->setEnabled(Z)V

    .line 223
    invoke-virtual {v10, v3}, Landroid/view/View;->setAlpha(F)V

    const-string v3, "\u6b63\u5728\u5f55\u97f3\u2026"

    .line 224
    invoke-virtual {v7, v3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 225
    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v3

    iget v3, v3, Lcom/etherealnymph/courseflow/Palette;->accent:I

    invoke-virtual {v7, v3}, Landroid/widget/TextView;->setTextColor(I)V

    .line 226
    new-instance v3, Lcom/etherealnymph/courseflow/RecorderSheet$1;

    invoke-direct {v3, v4, v5, v6, v0}, Lcom/etherealnymph/courseflow/RecorderSheet$1;-><init>([Z[ILandroid/widget/TextView;Landroid/os/Handler;)V

    invoke-virtual {v0, v3}, Landroid/os/Handler;->post(Ljava/lang/Runnable;)Z
    :try_end_ba
    .catch Ljava/lang/Exception; {:try_start_1a .. :try_end_ba} :catch_bb

    goto :goto_dc

    :catch_bb
    move-exception v0

    .line 237
    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    new-instance v3, Ljava/lang/StringBuilder;

    const-string v4, "\u65e0\u6cd5\u5f00\u59cb\u5f55\u97f3\uff1a"

    invoke-direct {v3, v4}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v1, v0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    const/4 v1, 0x0

    .line 238
    aget-object v0, v2, v1

    if-eqz v0, :cond_dc

    .line 239
    invoke-virtual {v0}, Landroid/media/MediaRecorder;->release()V

    const/4 v0, 0x0

    .line 240
    aput-object v0, v2, v1

    :cond_dc
    :goto_dc
    return-void
.end method
