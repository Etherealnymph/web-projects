.class public final Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public final key:Ljavax/crypto/SecretKey;

.field public final notes:Ljava/util/ArrayList;


# direct methods
.method constructor <init>(Ljavax/crypto/spec/SecretKeySpec;)V
    .registers 3

    .line 52
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 50
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;->notes:Ljava/util/ArrayList;

    .line 53
    iput-object p1, p0, Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;->key:Ljavax/crypto/SecretKey;

    return-void
.end method
