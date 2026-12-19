.class public final synthetic Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/MainActivity$Screen;

.field public final synthetic f$1:Ljava/lang/Object;

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity$Screen;Ljava/lang/Object;Lcom/etherealnymph/courseflow/Sheet;I)V
    .registers 5

    .line 0
    iput p4, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;->f$0:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;->f$1:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;->f$2:Lcom/etherealnymph/courseflow/Sheet;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 4

    iget v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;->$r8$classId:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;->f$2:Lcom/etherealnymph/courseflow/Sheet;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;->f$1:Ljava/lang/Object;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;->f$0:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    packed-switch v0, :pswitch_data_2c

    goto :goto_24

    :pswitch_c
    check-cast p0, Lcom/etherealnymph/courseflow/NotesScreen;

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Note;

    invoke-static {p0, v2, v1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$tz2F0zmMaWDBLbvtxZOVzLuD5y4(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Store$Note;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_14
    check-cast p0, Lcom/etherealnymph/courseflow/NotesScreen;

    check-cast v2, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    invoke-static {p0, v2, v1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$zYC2KUvVs7IKbZFKQSfqJc0EPqA(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/PrivateVault$Secret;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_1c
    check-cast p0, Lcom/etherealnymph/courseflow/AlarmScreen;

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Alarm;

    invoke-static {p0, v2, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$ZymgTIMC01H2IILLuHshodgovwA(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :goto_24
    check-cast p0, Lcom/etherealnymph/courseflow/TodosScreen;

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Todo;

    invoke-static {p0, v2, v1}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$_8sJO8532WxRY8o1F7U0h1f2E30(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_data_2c
    .packed-switch 0x0
        :pswitch_1c
        :pswitch_14
        :pswitch_c
    .end packed-switch
.end method
