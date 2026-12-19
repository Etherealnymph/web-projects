.class public final Lcom/etherealnymph/courseflow/Store$Note;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public attachments:Ljava/util/ArrayList;

.field public body:Ljava/lang/String;

.field public color:I

.field public createdAt:J

.field public id:Ljava/lang/String;

.field public pinned:Z

.field public title:Ljava/lang/String;

.field public updatedAt:J


# direct methods
.method public constructor <init>()V
    .registers 3

    .line 205
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-string v0, ""

    .line 206
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    .line 207
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    .line 208
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Note;->body:Ljava/lang/String;

    .line 209
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    iput-wide v0, p0, Lcom/etherealnymph/courseflow/Store$Note;->createdAt:J

    .line 210
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    iput-wide v0, p0, Lcom/etherealnymph/courseflow/Store$Note;->updatedAt:J

    .line 212
    sget-object v0, Lcom/etherealnymph/courseflow/Palette;->NOTE_COLORS:[I

    const/4 v1, 0x0

    aget v0, v0, v1

    iput v0, p0, Lcom/etherealnymph/courseflow/Store$Note;->color:I

    .line 213
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    return-void
.end method
