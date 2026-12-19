.class public final synthetic Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/RecordingsScreen;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Store$Recording;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda0;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/RecordingsScreen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda0;->f$1:Lcom/etherealnymph/courseflow/Store$Recording;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 3

    iget p1, p0, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda0;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda0;->f$1:Lcom/etherealnymph/courseflow/Store$Recording;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/RecordingsScreen;

    packed-switch p1, :pswitch_data_12

    goto :goto_e

    :pswitch_a
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->$r8$lambda$_McypA9N_e-_FIQUoXh1QS59Yms(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;)V

    return-void

    :goto_e
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->$r8$lambda$BDZSSyDxcbF-rW3ie6f4eQeSbJQ(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;)V

    return-void

    :pswitch_data_12
    .packed-switch 0x0
        :pswitch_a
    .end packed-switch
.end method
