.class public final Lcom/etherealnymph/courseflow/Store$Data;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public alarms:Ljava/util/ArrayList;

.field public alarmsSeeded:Z

.field public createdAt:J

.field public holidays:Ljava/util/ArrayList;

.field public notes:Ljava/util/ArrayList;

.field public recordingDir:Ljava/lang/String;

.field public recordings:Ljava/util/ArrayList;

.field public theme:Ljava/lang/String;

.field public timetable:Lcom/etherealnymph/courseflow/Store$Vault;

.field public todos:Ljava/util/ArrayList;

.field public vault:Lcom/etherealnymph/courseflow/Store$Vault;


# direct methods
.method public constructor <init>()V
    .registers 3

    .line 75
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-string v0, "system"

    .line 76
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Data;->theme:Ljava/lang/String;

    .line 77
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    iput-wide v0, p0, Lcom/etherealnymph/courseflow/Store$Data;->createdAt:J

    .line 78
    new-instance v0, Lcom/etherealnymph/courseflow/Store$Vault;

    const/4 v1, 0x2

    invoke-direct {v0, v1}, Lcom/etherealnymph/courseflow/Store$Vault;-><init>(I)V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 79
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    .line 80
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    .line 81
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    .line 82
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    .line 83
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Data;->recordings:Ljava/util/ArrayList;

    const-string v0, "Music/\u65f6\u5c7f"

    .line 84
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Data;->recordingDir:Ljava/lang/String;

    const/4 v0, 0x0

    .line 85
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/Store$Data;->alarmsSeeded:Z

    return-void
.end method
