.class public final synthetic Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;

.field public final synthetic f$1:I

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$3:Lcom/etherealnymph/courseflow/Palette;

.field public final synthetic f$4:Ljava/lang/Object;

.field public final synthetic f$5:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(ILandroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Vault;)V
    .registers 8

    const/4 v0, 0x0

    iput v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p5, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$0:Ljava/lang/Object;

    iput p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$1:I

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$3:Lcom/etherealnymph/courseflow/Palette;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$4:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$5:Ljava/lang/Object;

    return-void
.end method

.method public synthetic constructor <init>(I[ILcom/etherealnymph/courseflow/MainActivity;[I[Landroid/widget/TextView;Lcom/etherealnymph/courseflow/Palette;)V
    .registers 8

    const/4 v0, 0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$1:I

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$0:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$4:Ljava/lang/Object;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$5:Ljava/lang/Object;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$3:Lcom/etherealnymph/courseflow/Palette;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 19

    move-object/from16 v0, p0

    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->$r8$classId:I

    iget-object v2, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$5:Ljava/lang/Object;

    iget-object v3, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$4:Ljava/lang/Object;

    iget-object v4, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$0:Ljava/lang/Object;

    packed-switch v1, :pswitch_data_36

    goto :goto_21

    :pswitch_e
    move-object v5, v4

    check-cast v5, Lcom/etherealnymph/courseflow/Store$Course;

    iget v6, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$1:I

    iget-object v7, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v8, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$3:Lcom/etherealnymph/courseflow/Palette;

    move-object v9, v3

    check-cast v9, Lcom/etherealnymph/courseflow/Store$Vault;

    move-object v10, v2

    check-cast v10, Landroid/widget/LinearLayout;

    invoke-static/range {v5 .. v10}, Lcom/etherealnymph/courseflow/Pickers;->$r8$lambda$1jZBIa2WTgFCcTu7Hee20wMEGjo(Lcom/etherealnymph/courseflow/Store$Course;ILcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Landroid/widget/LinearLayout;)V

    return-void

    :goto_21
    iget v11, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$1:I

    move-object v12, v4

    check-cast v12, [I

    iget-object v13, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    move-object v14, v3

    check-cast v14, [I

    move-object v15, v2

    check-cast v15, [Landroid/widget/TextView;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;->f$3:Lcom/etherealnymph/courseflow/Palette;

    move-object/from16 v16, v0

    invoke-static/range {v11 .. v16}, Lcom/etherealnymph/courseflow/Pickers;->$r8$lambda$JnuI1cjdoH6WfNS6fNhshmnGY6o(I[ILcom/etherealnymph/courseflow/MainActivity;[I[Landroid/widget/TextView;Lcom/etherealnymph/courseflow/Palette;)V

    return-void

    :pswitch_data_36
    .packed-switch 0x0
        :pswitch_e
    .end packed-switch
.end method
