.class public final synthetic Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic f$0:[Lcom/etherealnymph/courseflow/Store$Attachment;

.field public final synthetic f$1:Ljava/lang/String;

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

.field public final synthetic f$3:[Ljava/io/File;

.field public final synthetic f$4:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$5:[I

.field public final synthetic f$6:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

.field public final synthetic f$7:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>([Lcom/etherealnymph/courseflow/Store$Attachment;Ljava/lang/String;Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;[Ljava/io/File;Lcom/etherealnymph/courseflow/MainActivity;[ILcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 9

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$0:[Lcom/etherealnymph/courseflow/Store$Attachment;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$1:Ljava/lang/String;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$2:Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$3:[Ljava/io/File;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$4:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$5:[I

    iput-object p7, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$6:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

    iput-object p8, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$7:Lcom/etherealnymph/courseflow/Sheet;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 18

    move-object/from16 v1, p0

    .line 108
    iget-object v0, v1, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$0:[Lcom/etherealnymph/courseflow/Store$Attachment;

    const/4 v2, 0x0

    aget-object v3, v0, v2

    if-nez v3, :cond_b

    goto/16 :goto_1e9

    :cond_b
    iget-object v3, v1, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$1:Ljava/lang/String;

    if-eqz v3, :cond_15

    .line 109
    invoke-virtual {v3}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-eqz v4, :cond_2b

    .line 110
    :cond_15
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v3

    invoke-static {v3}, Lcom/etherealnymph/courseflow/Dates;->monthDay(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v3

    new-instance v4, Ljava/lang/StringBuilder;

    const-string v5, "\u5f55\u97f3 \u00b7 "

    invoke-direct {v4, v5}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    :cond_2b
    iget-object v4, v1, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$2:Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

    iget-object v5, v1, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$4:Lcom/etherealnymph/courseflow/MainActivity;

    if-eqz v4, :cond_18a

    .line 112
    iget-object v0, v1, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$3:[Ljava/io/File;

    aget-object v6, v0, v2

    if-nez v6, :cond_3a

    const-wide/16 v6, 0x0

    goto :goto_3e

    :cond_3a
    invoke-virtual {v6}, Ljava/io/File;->length()J

    move-result-wide v6

    .line 113
    :goto_3e
    aget-object v0, v0, v2

    const-string v8, "is_pending"

    const-string v9, "\u65f6\u5c7f_"

    if-eqz v0, :cond_127

    .line 164
    invoke-virtual {v0}, Ljava/io/File;->exists()Z

    move-result v11

    if-nez v11, :cond_4e

    goto/16 :goto_127

    .line 167
    :cond_4e
    :try_start_4e
    new-instance v11, Landroid/content/ContentValues;

    invoke-direct {v11}, Landroid/content/ContentValues;-><init>()V

    .line 168
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v12

    new-instance v14, Ljava/lang/StringBuilder;

    invoke-direct {v14, v9}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v14, v12, v13}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v9, ".m4a"

    invoke-virtual {v14, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v14}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v9

    const-string v12, "_display_name"

    .line 169
    invoke-virtual {v11, v12, v9}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    const-string v9, "title"

    .line 170
    invoke-virtual {v11, v9, v3}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    const-string v9, "mime_type"

    const-string v12, "audio/mp4"

    .line 171
    invoke-virtual {v11, v9, v12}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 172
    invoke-virtual {v5}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v9

    iget-object v9, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v9, v9, Lcom/etherealnymph/courseflow/Store$Data;->recordingDir:Ljava/lang/String;

    if-eqz v9, :cond_8d

    .line 173
    invoke-virtual {v9}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v12

    invoke-virtual {v12}, Ljava/lang/String;->isEmpty()Z

    move-result v12

    if-eqz v12, :cond_a0

    :cond_8d
    sget-object v9, Landroid/os/Environment;->DIRECTORY_MUSIC:Ljava/lang/String;

    new-instance v12, Ljava/lang/StringBuilder;

    invoke-direct {v12}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v12, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v9, "/\u65f6\u5c7f"

    invoke-virtual {v12, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v12}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v9

    :cond_a0
    const-string v12, "relative_path"

    .line 174
    invoke-virtual {v11, v12, v9}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    const/4 v9, 0x1

    .line 175
    invoke-static {v9}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v9

    invoke-virtual {v11, v8, v9}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/Integer;)V

    .line 176
    invoke-virtual {v5}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v9

    sget-object v12, Landroid/provider/MediaStore$Audio$Media;->EXTERNAL_CONTENT_URI:Landroid/net/Uri;

    invoke-virtual {v9, v12, v11}, Landroid/content/ContentResolver;->insert(Landroid/net/Uri;Landroid/content/ContentValues;)Landroid/net/Uri;

    move-result-object v9
    :try_end_b7
    .catch Ljava/lang/Exception; {:try_start_4e .. :try_end_b7} :catch_11b

    if-nez v9, :cond_bb

    goto/16 :goto_127

    .line 178
    :cond_bb
    :try_start_bb
    new-instance v12, Ljava/io/FileInputStream;

    invoke-direct {v12, v0}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V
    :try_end_c0
    .catch Ljava/lang/Exception; {:try_start_bb .. :try_end_c0} :catch_11c

    .line 179
    :try_start_c0
    invoke-virtual {v5}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v13

    invoke-virtual {v13, v9}, Landroid/content/ContentResolver;->openOutputStream(Landroid/net/Uri;)Ljava/io/OutputStream;

    move-result-object v13
    :try_end_c8
    .catchall {:try_start_c0 .. :try_end_c8} :catchall_10f

    if-eqz v13, :cond_f9

    const/16 v14, 0x2000

    :try_start_cc
    new-array v14, v14, [B

    .line 183
    :goto_ce
    invoke-virtual {v12, v14}, Ljava/io/FileInputStream;->read([B)I

    move-result v15

    const/4 v10, -0x1

    if-eq v15, v10, :cond_d9

    invoke-virtual {v13, v14, v2, v15}, Ljava/io/OutputStream;->write([BII)V
    :try_end_d8
    .catchall {:try_start_cc .. :try_end_d8} :catchall_101

    goto :goto_ce

    .line 184
    :cond_d9
    :try_start_d9
    invoke-virtual {v13}, Ljava/io/OutputStream;->close()V
    :try_end_dc
    .catchall {:try_start_d9 .. :try_end_dc} :catchall_10f

    :try_start_dc
    invoke-virtual {v12}, Ljava/io/FileInputStream;->close()V

    .line 185
    invoke-virtual {v11}, Landroid/content/ContentValues;->clear()V

    .line 186
    invoke-static {v2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v10

    invoke-virtual {v11, v8, v10}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/Integer;)V

    .line 187
    invoke-virtual {v5}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v8

    const/4 v10, 0x0

    invoke-virtual {v8, v9, v11, v10, v10}, Landroid/content/ContentResolver;->update(Landroid/net/Uri;Landroid/content/ContentValues;Ljava/lang/String;[Ljava/lang/String;)I

    .line 189
    invoke-virtual {v0}, Ljava/io/File;->delete()Z

    .line 190
    invoke-virtual {v9}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object v10
    :try_end_f8
    .catch Ljava/lang/Exception; {:try_start_dc .. :try_end_f8} :catch_11c

    goto :goto_129

    .line 180
    :cond_f9
    :try_start_f9
    new-instance v0, Ljava/lang/IllegalStateException;

    const-string v8, "\u65e0\u6cd5\u5199\u5165\u624b\u673a\u5b58\u50a8"

    invoke-direct {v0, v8}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_101
    .catchall {:try_start_f9 .. :try_end_101} :catchall_101

    :catchall_101
    move-exception v0

    move-object v8, v0

    if-eqz v13, :cond_10e

    .line 178
    :try_start_105
    invoke-virtual {v13}, Ljava/io/OutputStream;->close()V
    :try_end_108
    .catchall {:try_start_105 .. :try_end_108} :catchall_109

    goto :goto_10e

    :catchall_109
    move-exception v0

    move-object v10, v0

    :try_start_10b
    invoke-virtual {v8, v10}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :cond_10e
    :goto_10e
    throw v8
    :try_end_10f
    .catchall {:try_start_10b .. :try_end_10f} :catchall_10f

    :catchall_10f
    move-exception v0

    move-object v8, v0

    :try_start_111
    invoke-virtual {v12}, Ljava/io/FileInputStream;->close()V
    :try_end_114
    .catchall {:try_start_111 .. :try_end_114} :catchall_115

    goto :goto_11a

    :catchall_115
    move-exception v0

    move-object v10, v0

    :try_start_117
    invoke-virtual {v8, v10}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_11a
    throw v8
    :try_end_11b
    .catch Ljava/lang/Exception; {:try_start_117 .. :try_end_11b} :catch_11c

    :catch_11b
    const/4 v9, 0x0

    :catch_11c
    if-eqz v9, :cond_127

    .line 194
    :try_start_11e
    invoke-virtual {v5}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0
    :try_end_122
    .catch Ljava/lang/Exception; {:try_start_11e .. :try_end_122} :catch_127

    const/4 v8, 0x0

    :try_start_123
    invoke-virtual {v0, v9, v8, v8}, Landroid/content/ContentResolver;->delete(Landroid/net/Uri;Ljava/lang/String;[Ljava/lang/String;)I
    :try_end_126
    .catch Ljava/lang/Exception; {:try_start_123 .. :try_end_126} :catch_128

    goto :goto_128

    :catch_127
    :cond_127
    :goto_127
    const/4 v8, 0x0

    :catch_128
    :goto_128
    move-object v10, v8

    :goto_129
    if-nez v10, :cond_132

    const-string v0, "\u4fdd\u5b58\u5230\u624b\u673a\u5931\u8d25\uff0c\u8bf7\u68c0\u67e5\u5b58\u50a8\u7a7a\u95f4"

    .line 115
    invoke-static {v5, v0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto/16 :goto_1e9

    .line 118
    :cond_132
    new-instance v0, Lcom/etherealnymph/courseflow/Store$Recording;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$Recording;-><init>()V

    const-string v8, "rec"

    .line 119
    invoke-static {v8}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v8

    iput-object v8, v0, Lcom/etherealnymph/courseflow/Store$Recording;->id:Ljava/lang/String;

    .line 120
    iput-object v3, v0, Lcom/etherealnymph/courseflow/Store$Recording;->name:Ljava/lang/String;

    .line 121
    iput-object v10, v0, Lcom/etherealnymph/courseflow/Store$Recording;->uri:Ljava/lang/String;

    .line 122
    iget-object v3, v1, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$5:[I

    aget v2, v3, v2

    int-to-long v2, v2

    const-wide/16 v8, 0x3e8

    mul-long/2addr v2, v8

    iput-wide v2, v0, Lcom/etherealnymph/courseflow/Store$Recording;->durationMs:J

    .line 123
    iput-wide v6, v0, Lcom/etherealnymph/courseflow/Store$Recording;->size:J

    .line 124
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v2

    iput-wide v2, v0, Lcom/etherealnymph/courseflow/Store$Recording;->createdAt:J

    .line 125
    invoke-virtual {v5}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v2

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Data;->recordings:Ljava/util/ArrayList;

    invoke-virtual {v2, v0}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 126
    invoke-virtual {v5}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 127
    iget-object v0, v4, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;->f$0:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    check-cast v0, Lcom/etherealnymph/courseflow/RecordingsScreen;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->$r8$lambda$_TXpcDYNH4bxixBluDaoyWeaP8E(Lcom/etherealnymph/courseflow/RecordingsScreen;)V

    .line 128
    invoke-virtual {v5}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->recordingDir:Ljava/lang/String;

    if-eqz v0, :cond_17e

    .line 129
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-eqz v2, :cond_180

    :cond_17e
    const-string v0, "Music/\u65f6\u5c7f"

    :cond_180
    const-string v2, "\u5df2\u4fdd\u5b58\u5230\u624b\u673a "

    invoke-virtual {v2, v0}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-static {v5, v0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_1e4

    :cond_18a
    iget-object v4, v1, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$6:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

    if-eqz v4, :cond_196

    .line 131
    aget-object v0, v0, v2

    check-cast v4, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;

    invoke-virtual {v4, v0}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;->onAttachment(Lcom/etherealnymph/courseflow/Store$Attachment;)V

    goto :goto_1e4

    .line 133
    :cond_196
    new-instance v4, Lcom/etherealnymph/courseflow/Store$Note;

    invoke-direct {v4}, Lcom/etherealnymph/courseflow/Store$Note;-><init>()V

    const-string v6, "note"

    .line 134
    invoke-static {v6}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    iput-object v6, v4, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    .line 135
    iput-object v3, v4, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    .line 136
    aget-object v3, v0, v2

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    new-instance v6, Ljava/lang/StringBuilder;

    const-string v7, "[\u5f55\u97f3](attachment:"

    invoke-direct {v6, v7}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v6, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v3, ")"

    invoke-virtual {v6, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v6}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    iput-object v3, v4, Lcom/etherealnymph/courseflow/Store$Note;->body:Ljava/lang/String;

    .line 137
    iget-object v3, v4, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    aget-object v0, v0, v2

    invoke-virtual {v3, v0}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 138
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v2

    iput-wide v2, v4, Lcom/etherealnymph/courseflow/Store$Note;->createdAt:J

    .line 139
    iput-wide v2, v4, Lcom/etherealnymph/courseflow/Store$Note;->updatedAt:J

    .line 140
    invoke-virtual {v5}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {v0, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 141
    invoke-virtual {v5}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    const-string v0, "\u5df2\u4fdd\u5b58\u4e3a\u8bed\u97f3\u7b14\u8bb0"

    .line 142
    invoke-static {v5, v0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    .line 144
    :goto_1e4
    iget-object v0, v1, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;->f$7:Lcom/etherealnymph/courseflow/Sheet;

    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    :goto_1e9
    return-void
.end method
