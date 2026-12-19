.class public final synthetic Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/util/function/Predicate;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/NotesScreen;

.field public final synthetic f$1:Ljava/lang/String;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/NotesScreen;Ljava/lang/String;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda0;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/NotesScreen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda0;->f$1:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final test(Ljava/lang/Object;)Z
    .registers 4

    iget v0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda0;->$r8$classId:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/NotesScreen;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda0;->f$1:Ljava/lang/String;

    packed-switch v0, :pswitch_data_18

    goto :goto_11

    :pswitch_a
    check-cast p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    invoke-static {v1, p0, p1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$gpW5Z8MbP1vRLHNG5JrCXaErAks(Lcom/etherealnymph/courseflow/NotesScreen;Ljava/lang/String;Lcom/etherealnymph/courseflow/PrivateVault$Secret;)Z

    move-result p0

    return p0

    :goto_11
    check-cast p1, Lcom/etherealnymph/courseflow/Store$Note;

    invoke-static {v1, p0, p1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$QkgWNXo489Hezha4Mk2j_CCISWM(Lcom/etherealnymph/courseflow/NotesScreen;Ljava/lang/String;Lcom/etherealnymph/courseflow/Store$Note;)Z

    move-result p0

    return p0

    :pswitch_data_18
    .packed-switch 0x0
        :pswitch_a
    .end packed-switch
.end method
