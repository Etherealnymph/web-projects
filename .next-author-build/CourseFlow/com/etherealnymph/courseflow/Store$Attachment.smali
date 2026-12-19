.class public final Lcom/etherealnymph/courseflow/Store$Attachment;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public createdAt:J

.field public id:Ljava/lang/String;

.field public mime:Ljava/lang/String;

.field public name:Ljava/lang/String;

.field public path:Ljava/lang/String;

.field public size:J

.field public type:Ljava/lang/String;

.field public uri:Ljava/lang/String;


# direct methods
.method public constructor <init>()V
    .registers 3

    .line 194
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-string v0, ""

    .line 195
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    const-string v1, "file"

    .line 196
    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    .line 197
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    .line 198
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    .line 199
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->uri:Ljava/lang/String;

    .line 200
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->mime:Ljava/lang/String;

    .line 202
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    iput-wide v0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->createdAt:J

    return-void
.end method
