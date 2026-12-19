.class public final synthetic Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda8;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/util/function/Predicate;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/PrivateVault$Secret;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/PrivateVault$Secret;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda8;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda8;->f$0:Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final test(Ljava/lang/Object;)Z
    .registers 3

    iget v0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda8;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda8;->f$0:Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    packed-switch v0, :pswitch_data_1e

    goto :goto_13

    :pswitch_8
    check-cast p1, Lcom/etherealnymph/courseflow/Store$PrivateNote;

    .line 664
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$PrivateNote;->id:Ljava/lang/String;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->id:Ljava/lang/String;

    invoke-virtual {p1, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    return p0

    .line 0
    :goto_13
    check-cast p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    .line 665
    iget-object p1, p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->id:Ljava/lang/String;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->id:Ljava/lang/String;

    invoke-virtual {p1, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    return p0

    :pswitch_data_1e
    .packed-switch 0x0
        :pswitch_8
    .end packed-switch
.end method
