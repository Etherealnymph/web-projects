.class public final Lcom/etherealnymph/courseflow/Store$PrivateNote;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public cipher:Ljava/lang/String;

.field public id:Ljava/lang/String;

.field public iv:Ljava/lang/String;

.field public updatedAt:J


# direct methods
.method public constructor <init>()V
    .registers 3

    .line 274
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-string v0, ""

    .line 275
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$PrivateNote;->id:Ljava/lang/String;

    .line 276
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$PrivateNote;->iv:Ljava/lang/String;

    .line 277
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$PrivateNote;->cipher:Ljava/lang/String;

    .line 278
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    iput-wide v0, p0, Lcom/etherealnymph/courseflow/Store$PrivateNote;->updatedAt:J

    return-void
.end method
