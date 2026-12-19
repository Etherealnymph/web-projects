.class public final Lcom/etherealnymph/courseflow/Store$Holiday;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public date:Ljava/lang/String;

.field public name:Ljava/lang/String;

.field public workday:Z


# direct methods
.method public constructor <init>()V
    .registers 2

    .line 231
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-string v0, ""

    .line 232
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Holiday;->date:Ljava/lang/String;

    .line 233
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Holiday;->name:Ljava/lang/String;

    return-void
.end method
