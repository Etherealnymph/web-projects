.class public final Lcom/etherealnymph/courseflow/PrivateVault$Secret;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public attachments:Ljava/util/ArrayList;

.field public body:Ljava/lang/String;

.field public id:Ljava/lang/String;

.field public title:Ljava/lang/String;

.field public updatedAt:J


# direct methods
.method public constructor <init>()V
    .registers 2

    .line 38
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 36
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->attachments:Ljava/util/ArrayList;

    return-void
.end method

.method public constructor <init>(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;J)V
    .registers 7

    .line 40
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 36
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->attachments:Ljava/util/ArrayList;

    .line 41
    iput-object p1, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->id:Ljava/lang/String;

    .line 42
    iput-object p2, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->title:Ljava/lang/String;

    .line 43
    iput-object p3, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->body:Ljava/lang/String;

    .line 44
    iput-wide p4, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->updatedAt:J

    return-void
.end method
