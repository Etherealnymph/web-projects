.class public final synthetic Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;

.field public final synthetic f$1:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Object;Lcom/etherealnymph/courseflow/Sheet;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;->f$1:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;->f$0:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method public synthetic constructor <init>(Ljava/lang/Object;Ljava/lang/Object;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;->f$0:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;->f$1:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 4

    iget p1, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;->f$1:Ljava/lang/Object;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;->f$0:Ljava/lang/Object;

    packed-switch p1, :pswitch_data_9a

    goto/16 :goto_91

    :pswitch_b
    check-cast v0, Lcom/etherealnymph/courseflow/ScheduleScreen;

    check-cast p0, Lcom/etherealnymph/courseflow/Sheet;

    invoke-static {v0, p0}, Lcom/etherealnymph/courseflow/ScheduleScreen;->$r8$lambda$zOqhzC9Xv0yyBmj0LkEVXirORgc(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_13
    check-cast p0, Lcom/etherealnymph/courseflow/Store$Attachment;

    check-cast v0, Landroid/app/Activity;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/RichText;->$r8$lambda$fbDYH5jozo66EH60gNjZnmdDuOE(Lcom/etherealnymph/courseflow/Store$Attachment;Landroid/app/Activity;)V

    return-void

    :pswitch_1b
    check-cast p0, Lcom/etherealnymph/courseflow/RichEditorHelper;

    check-cast v0, Ljava/lang/Runnable;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->$r8$lambda$LKu-wwhfPelnrvQFPO1qg1Sghmk(Lcom/etherealnymph/courseflow/RichEditorHelper;Ljava/lang/Runnable;)V

    return-void

    :pswitch_23
    check-cast p0, Lcom/etherealnymph/courseflow/RichEditorHelper;

    check-cast v0, Lcom/etherealnymph/courseflow/Store$Attachment;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->$r8$lambda$eIiPXQKgBDOO6UFtr0VV8gCL7A4(Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/Store$Attachment;)V

    return-void

    :pswitch_2b
    check-cast p0, Lcom/etherealnymph/courseflow/NotesScreen;

    check-cast v0, Lcom/etherealnymph/courseflow/Store$Note;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$ugzKlyQzww0GHVWBMNVR1Dg5BhQ(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Store$Note;)V

    return-void

    :pswitch_33
    check-cast p0, Lcom/etherealnymph/courseflow/NotesScreen;

    check-cast v0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$WFTujAG4V_knZ07D1d-HquUp5Oo(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/PrivateVault$Secret;)V

    return-void

    :pswitch_3b
    check-cast p0, Lcom/etherealnymph/courseflow/NotesScreen;

    check-cast v0, Landroid/widget/EditText;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$L_BhFR20EEMdgbn-buVAU6B1jS4(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;)V

    return-void

    :pswitch_43
    check-cast p0, Lcom/etherealnymph/courseflow/MainActivity;

    check-cast v0, Lcom/etherealnymph/courseflow/Store$Vault;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/MainActivity;->$r8$lambda$bT2H01ZMEjEFjuJtRDKnIm1rEzM(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Vault;)V

    return-void

    :pswitch_4b
    check-cast p0, Lcom/etherealnymph/courseflow/MainActivity;

    check-cast v0, [Ljava/lang/Runnable;

    .line 136
    new-instance p1, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;

    const/4 v1, 0x2

    invoke-direct {p1, v1, v0}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;-><init>(ILjava/lang/Object;)V

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->openHolidayManager(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/Runnable;)V

    return-void

    .line 0
    :pswitch_59
    check-cast v0, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

    check-cast p0, Lcom/etherealnymph/courseflow/Sheet;

    .line 130
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object p1

    .line 130
    iget-object v0, v0, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;->f$0:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    .line 130
    check-cast v0, Lcom/etherealnymph/courseflow/AgendaScreen;

    invoke-static {v0, p1}, Lcom/etherealnymph/courseflow/AgendaScreen;->$r8$lambda$FzYRkwWQANQ1g3OrSWLxAxN6pyk(Lcom/etherealnymph/courseflow/AgendaScreen;Ljava/time/LocalDate;)V

    .line 131
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void

    .line 0
    :pswitch_6c
    check-cast p0, Lcom/etherealnymph/courseflow/AgendaScreen;

    check-cast v0, Ljava/time/LocalDate;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/AgendaScreen;->$r8$lambda$StR1yrnD8m10l-b-3oJd0ApwEJI(Lcom/etherealnymph/courseflow/AgendaScreen;Ljava/time/LocalDate;)V

    return-void

    :pswitch_74
    check-cast p0, Lcom/etherealnymph/courseflow/AgendaScreen;

    check-cast v0, Ljava/lang/String;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/AgendaScreen;->$r8$lambda$N-9SWsJ-K6SzPGzcP4aoaLKxsn8(Lcom/etherealnymph/courseflow/AgendaScreen;Ljava/lang/String;)V

    return-void

    :pswitch_7c
    check-cast p0, Lcom/etherealnymph/courseflow/AgendaScreen;

    check-cast v0, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/AgendaScreen;->$r8$lambda$uxNL0DCKm1dqEK9yvF8Mul0PpjE(Lcom/etherealnymph/courseflow/AgendaScreen;Lcom/etherealnymph/courseflow/AgendaScreen$Occ;)V

    return-void

    :pswitch_84
    check-cast p0, Lcom/etherealnymph/courseflow/Sheet;

    check-cast v0, Ljava/lang/Runnable;

    .line 229
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    if-eqz v0, :cond_90

    .line 230
    invoke-interface {v0}, Ljava/lang/Runnable;->run()V

    :cond_90
    return-void

    .line 0
    :goto_91
    check-cast p0, Lcom/etherealnymph/courseflow/AlarmScreen;

    check-cast v0, Ljava/lang/String;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$D0aeWdamNPaUawGl11gpBLxmIoI(Lcom/etherealnymph/courseflow/AlarmScreen;Ljava/lang/String;)V

    return-void

    nop

    :pswitch_data_9a
    .packed-switch 0x0
        :pswitch_84
        :pswitch_7c
        :pswitch_74
        :pswitch_6c
        :pswitch_59
        :pswitch_4b
        :pswitch_43
        :pswitch_3b
        :pswitch_33
        :pswitch_2b
        :pswitch_23
        :pswitch_1b
        :pswitch_13
        :pswitch_b
    .end packed-switch
.end method
