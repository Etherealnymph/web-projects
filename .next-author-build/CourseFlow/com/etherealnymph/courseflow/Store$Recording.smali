.class public final Lcom/etherealnymph/courseflow/Store$Recording;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public createdAt:J

.field public durationMs:J

.field public id:Ljava/lang/String;

.field public name:Ljava/lang/String;

.field public size:J

.field public uri:Ljava/lang/String;


# direct methods
.method public constructor <init>()V
    .registers 3

    .line 258
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-string v0, ""

    .line 259
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Recording;->id:Ljava/lang/String;

    .line 260
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Recording;->name:Ljava/lang/String;

    .line 261
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Recording;->uri:Ljava/lang/String;

    const-wide/16 v0, 0x0

    .line 262
    iput-wide v0, p0, Lcom/etherealnymph/courseflow/Store$Recording;->durationMs:J

    .line 263
    iput-wide v0, p0, Lcom/etherealnymph/courseflow/Store$Recording;->size:J

    .line 264
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    iput-wide v0, p0, Lcom/etherealnymph/courseflow/Store$Recording;->createdAt:J

    return-void
.end method
