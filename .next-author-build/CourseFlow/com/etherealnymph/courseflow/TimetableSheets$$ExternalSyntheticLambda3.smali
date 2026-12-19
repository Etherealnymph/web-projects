.class public final synthetic Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Palette;

.field public final synthetic f$2:Ljava/lang/Object;

.field public final synthetic f$3:Ljava/lang/Object;

.field public final synthetic f$4:Ljava/lang/Object;

.field public final synthetic f$5:I

.field public final synthetic f$6:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(ILandroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/Store$Vault;)V
    .registers 9

    const/4 v0, 0x0

    iput v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$1:Lcom/etherealnymph/courseflow/Palette;

    iput-object p7, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$2:Ljava/lang/Object;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$3:Ljava/lang/Object;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$4:Ljava/lang/Object;

    iput p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$5:I

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$6:Ljava/lang/Object;

    return-void
.end method

.method public synthetic constructor <init>([II[I[Landroid/widget/TextView;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/MainActivity;[Landroid/widget/TextView;)V
    .registers 9

    const/4 v0, 0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$2:Ljava/lang/Object;

    iput p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$5:I

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$3:Ljava/lang/Object;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$4:Ljava/lang/Object;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$1:Lcom/etherealnymph/courseflow/Palette;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p7, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$6:Ljava/lang/Object;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 22

    move-object/from16 v0, p0

    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->$r8$classId:I

    iget-object v2, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$6:Ljava/lang/Object;

    iget-object v3, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$4:Ljava/lang/Object;

    iget-object v4, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$3:Ljava/lang/Object;

    iget-object v5, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$2:Ljava/lang/Object;

    packed-switch v1, :pswitch_data_42

    goto :goto_26

    :pswitch_10
    iget-object v6, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v7, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$1:Lcom/etherealnymph/courseflow/Palette;

    move-object v8, v5

    check-cast v8, Lcom/etherealnymph/courseflow/Store$Vault;

    move-object v9, v4

    check-cast v9, Lcom/etherealnymph/courseflow/Store$Session;

    move-object v10, v3

    check-cast v10, Lcom/etherealnymph/courseflow/Store$Course;

    iget v11, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$5:I

    move-object v12, v2

    check-cast v12, Landroid/widget/LinearLayout;

    invoke-static/range {v6 .. v12}, Lcom/etherealnymph/courseflow/Pickers;->$r8$lambda$lbMYIcdcHu5c0fQZwZ09mW1x51E(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/Store$Course;ILandroid/widget/LinearLayout;)V

    return-void

    :goto_26
    move-object v13, v5

    check-cast v13, [I

    iget v14, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$5:I

    move-object v15, v4

    check-cast v15, [I

    move-object/from16 v16, v3

    check-cast v16, [Landroid/widget/TextView;

    iget-object v1, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$1:Lcom/etherealnymph/courseflow/Palette;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    move-object/from16 v19, v2

    check-cast v19, [Landroid/widget/TextView;

    move-object/from16 v17, v1

    move-object/from16 v18, v0

    invoke-static/range {v13 .. v19}, Lcom/etherealnymph/courseflow/Pickers;->$r8$lambda$pF6l2vteDgBgXYgPmS9yd-8dj4o([II[I[Landroid/widget/TextView;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/MainActivity;[Landroid/widget/TextView;)V

    return-void

    :pswitch_data_42
    .packed-switch 0x0
        :pswitch_10
    .end packed-switch
.end method
