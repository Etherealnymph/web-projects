.class public final synthetic Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/NotesScreen;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;->f$0:Lcom/etherealnymph/courseflow/NotesScreen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;->f$1:Lcom/etherealnymph/courseflow/Sheet;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 3

    iget v0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;->$r8$classId:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;->f$1:Lcom/etherealnymph/courseflow/Sheet;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;->f$0:Lcom/etherealnymph/courseflow/NotesScreen;

    packed-switch v0, :pswitch_data_2a

    goto :goto_26

    :pswitch_a
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$qwe13nJZ0IZ3ySHffh5yy_MvZpY(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_e
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$saMan03bjgXlyIGiNt7RwfBodSE(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_12
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$E4Wx3C4DVWqNBGX5XWfRlbhV2Ww(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_16
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$jAJQk6dePcpsFAV8vAbgyIaPJqQ(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_1a
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$IIpZwMYePkVjvrV1E89sTELl_sA(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_1e
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$txo-4GUAxAkz1-UfDznwbLN5SuU(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_22
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$hv1KKKQ64PXs1UBN2BV2XSe-In4(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :goto_26
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$M-FgBiAFRvBlh0knJ_TOGwRElTU(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_data_2a
    .packed-switch 0x0
        :pswitch_22
        :pswitch_1e
        :pswitch_1a
        :pswitch_16
        :pswitch_12
        :pswitch_e
        :pswitch_a
    .end packed-switch
.end method
