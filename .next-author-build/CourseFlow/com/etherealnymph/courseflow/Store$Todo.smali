.class public final Lcom/etherealnymph/courseflow/Store$Todo;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public advanceAlarm:Z

.field public advanceMinutes:I

.field public attachments:Ljava/util/ArrayList;

.field public createdAt:J

.field public done:Z

.field public doneAt:J

.field public dueAt:J

.field public id:Ljava/lang/String;

.field public note:Ljava/lang/String;

.field public priority:I

.field public remindAt:J

.field public title:Ljava/lang/String;


# direct methods
.method public constructor <init>()V
    .registers 3

    .line 216
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-string v0, ""

    .line 217
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    .line 218
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    .line 219
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    .line 223
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    iput-wide v0, p0, Lcom/etherealnymph/courseflow/Store$Todo;->createdAt:J

    const/16 v0, 0x78

    .line 226
    iput v0, p0, Lcom/etherealnymph/courseflow/Store$Todo;->advanceMinutes:I

    .line 228
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    return-void
.end method
