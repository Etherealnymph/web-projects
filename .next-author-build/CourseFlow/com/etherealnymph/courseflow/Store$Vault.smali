.class public final Lcom/etherealnymph/courseflow/Store$Vault;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public notes:Ljava/util/ArrayList;

.field public salt:Ljava/lang/String;

.field public verifierCipher:Ljava/lang/Object;

.field public verifierIv:Ljava/io/Serializable;


# direct methods
.method public constructor <init>(I)V
    .registers 4

    const/4 v0, 0x1

    const-string v1, ""

    if-eq p1, v0, :cond_3d

    const/4 v0, 0x2

    if-eq p1, v0, :cond_19

    .line 267
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 268
    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    .line 269
    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    .line 270
    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    .line 271
    new-instance p1, Ljava/util/ArrayList;

    invoke-direct {p1}, Ljava/util/ArrayList;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    return-void

    .line 89
    :cond_19
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-string p1, "\u6211\u7684\u8bfe\u8868"

    .line 90
    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    .line 91
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object p1

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object p1

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    .line 92
    new-instance p1, Ljava/util/ArrayList;

    invoke-direct {p1}, Ljava/util/ArrayList;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    .line 93
    new-instance p1, Ljava/util/ArrayList;

    invoke-direct {p1}, Ljava/util/ArrayList;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    return-void

    .line 281
    :cond_3d
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 282
    new-instance p1, Ljava/util/ArrayList;

    invoke-direct {p1}, Ljava/util/ArrayList;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    .line 283
    new-instance p1, Ljava/util/ArrayList;

    invoke-direct {p1}, Ljava/util/ArrayList;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    .line 285
    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    return-void
.end method
